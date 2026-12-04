#!/usr/bin/env python3
"""Produce a structured timing audit for a completed ORFS run.

Runs ``scripts/audit_timing.tcl`` in the pinned OpenROAD build and records the
tool's own unit/clock/coverage view together with the Liberty declarations that
define those units. The output is the artifact ``verify_run.py`` requires before
it will interpret a timing number: without a unit and a corner, a slack value is
not evidence.

Environment: OpenROAD is invoked from PATH (use WSL for the local mirror).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
TCL = ROOT / "scripts" / "audit_timing.tcl"
AUDIT_SCHEMA = "timing_audit/v2"
MANDATORY_SECTIONS = (
    "LIBERTY", "LOAD", "RC_CORNER", "SPEF", "TIMING_UPDATE",
    "REPORT_UNITS", "CLOCK_PROPERTIES", "WORST_SLACK",
    "CHECK_SETUP", "PARASITICS", "COVERAGE",
)
LEGACY_TIMING_SECTION = "UPDATE_TIMING"
CAPABILITY_ID = "sta_find_timing"
CAPABILITY_INVOCATION = "::sta::find_timing -full_update"

UNIT_RE = re.compile(r"^\s*(time|capacitance|resistance|voltage|current|power|distance)\s+(\S+)\s*$", re.M)
CAPABILITY_AVAILABLE_RE = re.compile(r"^CAPABILITY_AVAILABLE\s+(\S+)\s*$", re.M)
CAPABILITY_UNAVAILABLE_RE = re.compile(r"^CAPABILITY_UNAVAILABLE\s+(\S+)\s*$", re.M)
CAPABILITY_DETAIL_RE = re.compile(r"^CAPABILITY_DETAIL\s+(\S+):\s*(.*)$", re.M)
CAPABILITY_INVOCATION_RE = re.compile(r"^CAPABILITY_INVOCATION\s+(\S+):\s*(.*)$", re.M)
# Strict numeric tokens: no NaN/inf, no repeated dots, no partial prefixes.
NUMBER = r"(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)"
CLOCK_RE = re.compile(rf"^(\S+)\s+({NUMBER})\s+({NUMBER})\s+({NUMBER})\s*$", re.M)
WORST_RE = re.compile(rf"worst slack (max|min)\s+({NUMBER})(?=\s|$)")
PERIOD_RE = re.compile(rf"period_min\s*=\s*({NUMBER}|inf)\s*fmax\s*=\s*(\S+)")
UNANNOTATED_RE = re.compile(r"Found\s+(\d+)\s+unannotated drivers")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def section(text: str, name: str) -> str:
    marker = re.compile(rf"^===== {re.escape(name)} =====[ \t]*\r?$", re.M)
    match = marker.search(text)
    if match is None:
        return ""
    start = match.end()
    nxt = text.find("\n===== ", start)
    return (text[start:nxt] if nxt >= 0 else text[start:]).strip("\n")


def liberty_meta(lib: Path) -> dict[str, Any]:
    text = lib.read_text(encoding="utf-8", errors="replace")

    def one(pattern: str) -> str | None:
        m = re.search(pattern, text)
        return m.group(1) if m else None

    return {
        "path": str(lib),
        "sha256": sha256(lib),
        "time_unit": one(r'time_unit\s*:\s*"([^"]+)"'),
        "capacitance_unit": one(r'capacitance_unit\s*:\s*"([^"]+)"'),
        "voltage_unit": one(r'voltage_unit\s*:\s*"([^"]+)"'),
        "nom_voltage": one(r"nom_voltage\s*:\s*([0-9.]+)"),
        "nom_temperature": one(r"nom_temperature\s*:\s*([0-9.]+)"),
        "nom_process": one(r"nom_process\s*:\s*([0-9.]+)"),
        "default_operating_conditions": one(
            r"default_operating_conditions\s*:\s*([A-Za-z0-9_.]+)"),
    }


def find_results(run: Path) -> Path:
    hits = sorted(run.rglob("6_final.odb"))
    if not hits:
        raise SystemExit(f"no 6_final.odb under {run}")
    return hits[0].parent


def _finite(value: float | None) -> float | None:
    return value if value is not None and math.isfinite(value) else None


def _finite_text(value: str) -> float | None:
    """Parse a numeric token without allowing malformed values to raise."""
    try:
        return _finite(float(value))
    except (TypeError, ValueError, OverflowError):
        return None


def _duplicates(values: list[str]) -> list[str]:
    return sorted({value for value in values if values.count(value) > 1})


def parse(raw: str) -> dict[str, Any]:
    """Parse an audit stream, failing closed on missing/error sections.

    Warning text from ``check_setup -verbose`` is never treated as an endpoint
    count. The count, when available, comes from the UNCONSTRAINED report's
    Startpoint/Endpoint pairs. Missing or unsupported sections yield ``None``.
    Contradictory, duplicated, malformed or unsupported evidence is incomplete.
    """
    section_ok_entries = re.findall(r"^SECTION_OK (\w+)\s*$", raw, re.M)
    section_ok = set(section_ok_entries)
    section_errors = [{"section": m.group(1), "detail": m.group(2).strip()}
                      for m in re.finditer(r"^SECTION_ERROR (\w+):?\s*(.*)$", raw, re.M)]
    unsupported = [{"section": m.group(1), "detail": m.group(2).strip()}
                   for m in re.finditer(r"^SECTION_UNSUPPORTED (\w+):?\s*(.*)$", raw, re.M)]
    section_markers = re.findall(r"^===== ([A-Za-z0-9_]+) =====[ \t]*\r?$", raw, re.M)
    status_entries = re.findall(r"^AUDIT_STATUS (\w+) errors=(\d+)\s*$", raw, re.M)
    audit_status_lines = re.findall(r"^AUDIT_STATUS\s+.*$", raw, re.M)
    audit_done_entries = re.findall(r"^===== AUDIT_DONE =====[ \t]*\r?$", raw, re.M)
    status = status_entries[0] if len(status_entries) == 1 else None
    audit_done = len(audit_done_entries) == 1

    capability_status = "UNKNOWN"
    capability_rc: int | None = None
    capability_detail: str | None = None
    available_entries = CAPABILITY_AVAILABLE_RE.findall(raw)
    unavailable_entries = CAPABILITY_UNAVAILABLE_RE.findall(raw)
    capability_status_entries = re.findall(r"^CAPABILITY_STATUS\s+(\S+)\s*$", raw, re.M)
    available = CAPABILITY_AVAILABLE_RE.search(raw)
    unavailable = CAPABILITY_UNAVAILABLE_RE.search(raw)
    capability_invocations = CAPABILITY_INVOCATION_RE.findall(raw)
    capability_invocation = CAPABILITY_INVOCATION
    if len(capability_invocations) == 1 and capability_invocations[0][0] == CAPABILITY_ID:
        capability_invocation = capability_invocations[0][1].strip()
    if (available and available.group(1) == CAPABILITY_ID
            and len(available_entries) == 1 and not unavailable_entries):
        capability_status = "AVAILABLE"
        capability_rc = 0
    elif (unavailable and unavailable.group(1) == CAPABILITY_ID
            and len(unavailable_entries) == 1 and not available_entries):
        capability_status = "UNAVAILABLE"
        detail = CAPABILITY_DETAIL_RE.search(raw)
        if detail and detail.group(1) == CAPABILITY_ID:
            capability_detail = detail.group(2).strip()
            rc_m = re.search(r"\brc=(\d+)\b", capability_detail)
            capability_rc = int(rc_m.group(1)) if rc_m else None

    capability_state_mismatch = (
        len(capability_status_entries) > 1
        or any(state not in ("AVAILABLE", "UNAVAILABLE") for state in capability_status_entries)
        or (available_entries and any(state != "AVAILABLE" for state in capability_status_entries))
        or (unavailable_entries and any(state != "UNAVAILABLE" for state in capability_status_entries))
    )
    error_names = {entry["section"] for entry in section_errors}
    unsupported_names = {entry["section"] for entry in unsupported}
    timing_ok_names = [name for name in ("TIMING_UPDATE", LEGACY_TIMING_SECTION)
                       if name in section_ok and name not in error_names
                       and name not in unsupported_names]
    if capability_status == "UNAVAILABLE":
        # Missing or uninvokable capability can never be converted into a pass.
        timing_ok = False
    elif capability_status == "AVAILABLE":
        timing_ok = bool(timing_ok_names)
    else:
        # v2 streams captured before the capability contract only used the
        # legacy UPDATE_TIMING section; keep reading them without upgrading a
        # stream that never emitted SECTION_OK for that section.
        timing_ok = LEGACY_TIMING_SECTION in timing_ok_names

    effective_mandatory = tuple(
        LEGACY_TIMING_SECTION if (name == "TIMING_UPDATE"
                                  and LEGACY_TIMING_SECTION in section_ok
                                  and "TIMING_UPDATE" not in section_ok)
        else name for name in MANDATORY_SECTIONS)
    mandatory_ok = all(name in section_ok for name in effective_mandatory)
    structure_ok = not (
        _duplicates(section_ok_entries) or _duplicates(section_markers)
        or _duplicates(available_entries) or _duplicates(unavailable_entries)
        or capability_state_mismatch
        or _duplicates([f"{name}={detail}" for name, detail in status_entries])
        or len(audit_status_lines) != 1 or len(status_entries) != 1 or len(audit_done_entries) != 1
        or len(capability_invocations) > 1
        or (capability_status == "AVAILABLE"
            and (len(capability_invocations) != 1
                 or capability_invocation != CAPABILITY_INVOCATION))
    )
    complete = bool(audit_done and status and status[0] == "OK" and int(status[1]) == 0
                    and mandatory_ok and not section_errors and not unsupported
                    and timing_ok and structure_ok)

    units = {k: v for k, v in UNIT_RE.findall(section(raw, "REPORT_UNITS"))}
    clock = None
    if "CLOCK_PROPERTIES" in section_ok:
        cm = CLOCK_RE.search(section(raw, "CLOCK_PROPERTIES"))
        if cm:
            period = _finite_text(cm.group(2))
            waveform = [_finite_text(cm.group(3)), _finite_text(cm.group(4))]
            if period is not None and period > 0 and all(v is not None for v in waveform):
                clock = {"name": cm.group(1), "period": period, "waveform": waveform}

    slack = {}
    if "WORST_SLACK" in section_ok:
        for m in WORST_RE.finditer(section(raw, "WORST_SLACK")):
            value = _finite_text(m.group(2))
            if value is not None:
                slack[m.group(1)] = value

    def min_period(name: str) -> dict[str, Any]:
        m = PERIOD_RE.search(section(raw, name)) if name in section_ok else None
        if not m:
            return {"period_min": None, "fmax": None}
        period = None if m.group(1) == "inf" else _finite_text(m.group(1))
        fmax = None if m.group(2) == "inf" else m.group(2)
        return {"period_min": period, "fmax": fmax}

    coverage: dict[str, Any] = {}
    if "COVERAGE" in section_ok:
        cov = section(raw, "COVERAGE")
        for key in ("input_ports", "output_ports", "register_clock_pins",
                    "registers", "clocks"):
            m = re.search(rf"^{key} (\d+)$", cov, re.M)
            coverage[key] = int(m.group(1)) if m else None
        for m in re.finditer(r"^clock (\S+) period (\S+)$", cov, re.M):
            coverage.setdefault("clock_periods", {})[m.group(1)] = (
                _finite_text(m.group(2)) if re.fullmatch(NUMBER, m.group(2)) else None)

    check_setup = section(raw, "CHECK_SETUP").strip()
    check_setup_completed = (("CHECK_SETUP_OK" in raw or "CHECK_SETUP" in section_ok)
                             and all(e["section"] != "CHECK_SETUP" for e in section_errors))
    warnings = [ln for ln in check_setup.splitlines()
                if ln.strip() and not ln.startswith(("SECTION_ERROR", "CHECK_SETUP_OK",
                                                     "SECTION_OK"))]
    # check_setup is the supported clean/ambiguous signal. A non-empty verbose
    # output means coverage is not established; its line count is NOT an
    # endpoint count. report_checks -unconstrained is retained as raw evidence
    # but is not converted into a fabricated endpoint total.
    unconstrained = 0 if check_setup_completed and not warnings else None
    un = section(raw, "UNCONSTRAINED") if "UNCONSTRAINED" in section_ok else ""
    coverage["unconstrained_endpoints"] = unconstrained
    coverage["check_setup_completed"] = check_setup_completed
    coverage["check_setup_warnings"] = warnings
    coverage["unconstrained_report_lines"] = len(
        re.findall(r"^\s*Startpoint:\s*\S+", un, re.M))

    par = section(raw, "PARASITICS") if "PARASITICS" in section_ok else ""
    parasitics = {
        "unannotated_drivers": (int(UNANNOTATED_RE.search(par).group(1))
                                if UNANNOTATED_RE.search(par) else None),
        "partially_unannotated_drivers": (int(m.group(1))
                                          if (m := re.search(
                                              r"Found\s+(\d+)\s+partially unannotated drivers", par))
                                          else None),
    }
    return {
        "schema": AUDIT_SCHEMA,
        "audit_complete": complete,
        "audit_status": status[0] if status else None,
        "capability": {
            "id": CAPABILITY_ID,
            "invocation": capability_invocation,
            "status": capability_status,
            "rc": capability_rc,
            "detail": capability_detail,
            "section": ("TIMING_UPDATE" if "TIMING_UPDATE" in timing_ok_names
                        else LEGACY_TIMING_SECTION if LEGACY_TIMING_SECTION in timing_ok_names
                        else None),
        },
        "section_ok": sorted(section_ok),
        "section_errors": section_errors,
        "unsupported_sections": unsupported,
        "units": units,
        "clock": clock,
        "slack": slack,
        "period_min": {
            "reg_to_reg": min_period("MIN_PERIOD_REG_TO_REG"),
            "including_ports": min_period("MIN_PERIOD_INCLUDING_PORTS"),
        },
        "coverage": coverage,
        "parasitics": parasitics,
        "check_setup": check_setup,
    }


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__,
                                formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--run", required=True)
    p.add_argument("--platform", required=True)
    p.add_argument("--macro-lib", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--openroad", default=os.environ.get("OPENROAD_EXE", "openroad"))
    args = p.parse_args()

    run = Path(args.run).resolve()
    platform = Path(args.platform).resolve()
    results = find_results(run)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    env = dict(os.environ)
    env.update(AUDIT_RESULTS=str(results), AUDIT_PLATFORM=str(platform),
               AUDIT_MACRO_LIB=args.macro_lib)
    exe = shutil.which(args.openroad) or args.openroad
    proc = subprocess.run([exe, "-no_init", "-exit", str(TCL)],
                          env=env, capture_output=True, text=True)
    raw = proc.stdout + proc.stderr
    raw_path = out.with_suffix(".raw.txt")
    raw_path.write_text(raw, encoding="utf-8")

    parsed = parse(raw)
    run_json = run / "evidence" / "run.json"
    run_id = None
    if run_json.is_file():
        try:
            run_id = json.loads(run_json.read_text(encoding="utf-8")).get("run_id")
        except (ValueError, OSError):
            run_id = None
    ev_manifest = run / "evidence" / "manifest.json"
    fingerprint = None
    if ev_manifest.is_file():
        try:
            fingerprint = json.loads(ev_manifest.read_text(encoding="utf-8")).get("digest")
        except (ValueError, OSError):
            fingerprint = None

    def first(name: str) -> Path | None:
        hits = sorted(run.rglob(name))
        return hits[0] if hits else None

    artifacts = {}
    for name in ("6_final.odb", "6_final.sdc", "6_final.spef",
                 "6_finish.rpt", "5_route_drc.rpt"):
        path = first(name)
        artifacts[name] = {"path": str(path) if path else None,
                           "sha256": sha256(path) if path and path.is_file() else None}

    meta = {
        "schema": AUDIT_SCHEMA,
        "run": str(run),
        "results_dir": str(results),
        "binding": {
            "run_id": run_id,
            "active_profile": os.environ.get("SATTVA_DESIGN_PROFILE", "UNKNOWN"),
            "dependency_fingerprint": fingerprint,
            "tool_identity": exe,
            "tool_sha256": sha256(Path(exe)) if Path(exe).is_file() else None,
            "artifacts": artifacts,
        },
        "openroad": exe,
        "openroad_sha256": sha256(Path(exe)) if Path(exe).is_file() else None,
        "returncode": proc.returncode,
        "raw_audit": str(raw_path),
        "raw_audit_sha256": sha256(raw_path),
        "liberty": [liberty_meta(platform / "lib" / "NangateOpenCellLibrary_typical.lib"),
                    liberty_meta(platform / "lib" / args.macro_lib)],
        "rc_corner": {
            "setrc": str(platform / "setRC.tcl"),
            "setrc_sha256": (sha256(platform / "setRC.tcl")
                             if (platform / "setRC.tcl").is_file() else None),
            "rcx_rules": str(platform / "rcx_patterns.rules"),
            "rcx_rules_sha256": (sha256(platform / "rcx_patterns.rules")
                                 if (platform / "rcx_patterns.rules").is_file() else None),
        },
    }
    meta.update(parsed)
    out.write_text(json.dumps(meta, indent=2, sort_keys=True, allow_nan=False) + "\n", encoding="utf-8")
    print(json.dumps({k: meta[k] for k in
                      ("schema", "audit_complete", "units", "clock", "slack",
                       "period_min", "coverage")},
                     indent=2, sort_keys=True, allow_nan=False))
    return 0 if proc.returncode == 0 and parsed["audit_complete"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
