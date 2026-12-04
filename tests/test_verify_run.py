#!/usr/bin/env python3
"""Fixtures for the strict run verifier (offline, no EDA).

Each test builds a synthetic run tree that reproduces one failure mode the
verifier must not wave through, plus one clean run that must pass. The point of
the suite is the *negative* cases: an empty report, an early zero count, stale
reports, absent units and identical incomplete runs.
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from verify_run import FAIL, PASS, UNKNOWN, verify_recovery, verify_run  # noqa: E402

FINISH_TEMPLATE = """finish report_tns
tns max 0.00
finish report_wns
wns max 0.00
finish report_worst_slack
worst slack max {slack}
finish report_clock_min_period
clk period_min = {period_min} fmax = {fmax}
finish setup_violation_count
setup violation count {setup}
finish hold_violation_count
hold violation count {hold}
"""

AUDIT = {
    "units": {"time": "1ns", "capacitance": "1fF", "resistance": "1kohm"},
    "clock": {"name": "clk", "period": 1000.0, "waveform": [0.0, 500.0]},
    "slack": {"max": 899.75, "min": 99.98},
    "period_min": {"reg_to_reg": {"period_min": 0.0, "fmax": None},
                   "including_ports": {"period_min": 100.25, "fmax": "9.97"}},
    "coverage": {"input_ports": 73, "output_ports": 32, "registers": 1,
                 "clocks": 1, "unconstrained_endpoints": 0},
    "parasitics": {"unannotated_drivers": 0, "partially_unannotated_drivers": 0},
}


def bound_audit(run: Path, base: dict | None = None) -> dict:
    """Build a run-bound v2 audit so verifier binding cannot be bypassed."""
    import hashlib
    audit = json.loads(json.dumps(base or AUDIT))
    audit.update({"schema": "timing_audit/v2", "audit_complete": True,
                  "audit_status": "OK", "section_errors": [], "returncode": 0})
    artifacts = {}
    for name in ("6_final.odb", "6_final.sdc", "6_final.spef",
                 "6_finish.rpt", "5_route_drc.rpt"):
        hits = sorted(run.rglob(name))
        artifacts[name] = {
            "path": str(hits[0]) if hits else None,
            "sha256": hashlib.sha256(hits[0].read_bytes()).hexdigest() if hits else None,
        }
    (run / "evidence" / "manifest.json").write_text(
        json.dumps({"digest": "test-fingerprint"}), encoding="utf-8")
    audit["binding"] = {"run_id": run.name, "active_profile": "nangate_macro_control",
                        "dependency_fingerprint": "test-fingerprint",
                        "tool_identity": "test", "tool_sha256": None,
                        "artifacts": artifacts}
    return audit


def make_run(root: Path, *, name="run", stages_rc=0, artifacts=True,
             drt_counts=(0,), drc_bytes=0, slack=899.75, setup=0, hold=0,
             finish=True, period_min=100.25, spef=True, rcx_nets=209,
             report_age_s=60) -> Path:
    run = root / name
    ev = run / "evidence"
    res = run / "work" / "results" / "nangate45" / "design" / "base"
    rep = run / "work" / "reports" / "nangate45" / "design" / "base"
    for d in (ev, res, rep):
        d.mkdir(parents=True, exist_ok=True)

    start = datetime.now(timezone.utc) - timedelta(seconds=600)
    end = start + timedelta(seconds=300)
    stages = [{"stage": "synth", "rc": stages_rc, "start": start.isoformat(),
               "end": end.isoformat()}]
    if stages_rc == 0:
        stages.append({"stage": "route", "rc": 0,
                       "start": end.isoformat(), "end": end.isoformat()})
    (ev / "run.json").write_text(json.dumps({
        "run_id": name, "run_dir": str(run), "overall_rc": stages_rc,
        "first_failed_stage": None if stages_rc == 0 else "synth",
        "stages": stages}), encoding="utf-8")
    for s in stages:
        (ev / f"stage_{s['stage']}.log").write_text("log\n", encoding="utf-8")

    route = ev / "stage_route.log"
    route.write_text("".join(
        f"[INFO DRT-0199]   Number of violations = {n}.\n" for n in drt_counts)
        + ("write_db 5_2_route.odb\nfillcell.tcl\n" if drt_counts else ""),
        encoding="utf-8")
    (ev / "stage_finish.log").write_text(
        f"[INFO RCX-0045] Extract {rcx_nets} nets, 677 rsegs, 677 caps, 1998 ccs\n",
        encoding="utf-8")

    if artifacts:
        for n in ("5_route.odb", "route.guide", "6_final.odb", "6_final.def",
                  "6_final.gds", "6_final.v"):
            (res / n).write_bytes(b"x" * 16)
        (res / "6_final.sdc").write_text(
            "create_clock -name clk -period 1000 [get_ports clk]\n", encoding="utf-8")
        if spef:
            (res / "6_final.spef").write_bytes(b"x" * 16)
        (res / "clock_period.txt").write_text("1000\n", encoding="utf-8")
        (rep / "5_route_drc.rpt").write_bytes(b"x" * drc_bytes)
        if finish:
            (rep / "6_finish.rpt").write_text(FINISH_TEMPLATE.format(
                slack=slack, period_min=period_min,
                fmax="9.97" if period_min else "inf",
                setup=setup, hold=hold), encoding="utf-8")
        stamp = (datetime.now(timezone.utc) - timedelta(seconds=report_age_s)).timestamp()
        for p in (rep / "5_route_drc.rpt", rep / "6_finish.rpt"):
            if p.exists():
                os.utime(p, (stamp, stamp))
    return run


class VerifierTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def status(self, run, audit=None):
        return verify_run(run, bound_audit(run) if audit is None else audit)

    def check(self, out, name):
        return next(c for c in out["checks"] if c["name"] == name)["status"]

    # ---- positive control -------------------------------------------------
    def test_clean_run_passes(self):
        out = self.status(make_run(self.root))
        self.assertEqual(out["overall"], PASS, out)

    # ---- missing endpoint artifacts --------------------------------------
    def test_both_runs_missing_endpoint_artifacts_fail(self):
        a = self.status(make_run(self.root, name="a", artifacts=False))
        b = self.status(make_run(self.root, name="b", artifacts=False))
        self.assertEqual(a["overall"], FAIL)
        self.assertEqual(b["overall"], FAIL)
        self.assertEqual(self.check(a, "artifacts"), FAIL)

    # ---- early zero then final nonzero ------------------------------------
    def test_early_zero_then_final_nonzero_fails(self):
        run = make_run(self.root, drt_counts=(0, 0, 3))
        out = self.status(run)
        self.assertEqual(self.check(out, "routing"), FAIL)
        self.assertEqual(out["overall"], FAIL)

    def test_last_zero_after_early_nonzero_passes(self):
        run = make_run(self.root, drt_counts=(164, 40, 25, 2, 0))
        self.assertEqual(self.check(self.status(run), "routing"), PASS)

    # ---- stale reports ----------------------------------------------------
    def test_stale_report_fails(self):
        run = make_run(self.root, report_age_s=3600)
        out = self.status(run)
        self.assertEqual(self.check(out, "report_freshness"), FAIL)
        self.assertEqual(out["overall"], FAIL)

    # ---- units ------------------------------------------------------------
    def test_missing_units_is_unknown_not_pass(self):
        run = make_run(self.root)
        out = verify_run(run, audit=None)
        self.assertEqual(self.check(out, "timing"), UNKNOWN)
        self.assertEqual(out["overall"], UNKNOWN)

    def test_audit_without_time_unit_is_unknown(self):
        run = make_run(self.root)
        audit = bound_audit(run)
        audit["units"] = {}
        out = verify_run(run, audit)
        self.assertEqual(self.check(out, "timing"), UNKNOWN)

    def test_wsl_mounted_raw_output_relocated_only_after_hash_match(self):
        run = make_run(self.root)
        raw_path = run / "recorded.raw.txt"
        raw_path.write_bytes(b"genuine recorded output used for offline path regression\n")
        raw_hash = hashlib.sha256(raw_path.read_bytes()).hexdigest()
        view = __import__("verify_run").load_run(run)
        mounted = "/mnt/d/SattvaRoute_publish/recorded.raw.txt"
        resolved = __import__("verify_run")._resolve_raw_output(mounted, view, raw_hash)
        self.assertEqual(resolved, raw_path)
        self.assertEqual(mounted, "/mnt/d/SattvaRoute_publish/recorded.raw.txt")  # provenance not rewritten
        self.assertNotEqual(__import__("verify_run")._resolve_raw_output(mounted, view, "0" * 64), raw_path)

    def test_timing_update_requires_supported_capability(self):
        run = make_run(self.root)
        audit = bound_audit(run)
        audit["capability"] = {"status": "AVAILABLE", "id": "forged",
                               "invocation": "::sta::find_timing -full_update", "rc": 0}
        audit["section_ok"] = ["TIMING_UPDATE"]
        out = verify_run(run, audit)
        self.assertEqual(self.check(out, "timing_update"), UNKNOWN)
        self.assertNotEqual(out["overall"], PASS)
        for empty in ({}, None):
            audit["capability"] = empty
            out = verify_run(run, audit)
            self.assertEqual(self.check(out, "timing_update"), UNKNOWN)
            self.assertNotEqual(out["overall"], PASS)
        audit["capability"] = {"status": "AVAILABLE", "id": "sta_find_timing",
                               "invocation": "::sta::find_timing -full_update EXTRA", "rc": 0}
        out = verify_run(run, audit)
        self.assertEqual(self.check(out, "timing_update"), UNKNOWN)
        self.assertNotEqual(out["overall"], PASS)

    # ---- unconstrained ----------------------------------------------------
    def test_unconstrained_endpoints_fail_coverage(self):
        run = make_run(self.root)
        audit = bound_audit(run)
        audit["coverage"]["unconstrained_endpoints"] = 4
        out = verify_run(run, audit)
        self.assertEqual(self.check(out, "timing_coverage"), FAIL)
        self.assertEqual(out["overall"], FAIL)

    # ---- nonzero violations with rc 0 ------------------------------------
    def test_nonzero_violations_with_rc_zero_fails(self):
        run = make_run(self.root, drt_counts=(0,), drc_bytes=120)
        out = self.status(run)
        self.assertEqual(self.check(out, "routing"), FAIL)
        self.assertEqual(out["overall"], FAIL)

    def test_timing_violation_with_rc_zero_fails(self):
        run = make_run(self.root, setup=2)
        out = self.status(run)
        self.assertEqual(self.check(out, "timing"), FAIL)
        self.assertEqual(out["overall"], FAIL)

    # ---- incomplete extraction -------------------------------------------
    def test_incomplete_extraction_fails(self):
        run = make_run(self.root, spef=False)
        out = self.status(run)
        self.assertEqual(self.check(out, "extraction"), FAIL)
        self.assertEqual(out["overall"], FAIL)

    def test_unannotated_parasitics_fail(self):
        run = make_run(self.root)
        audit = bound_audit(run)
        audit["parasitics"]["unannotated_drivers"] = 12
        out = verify_run(run, audit)
        self.assertEqual(self.check(out, "extraction"), FAIL)

    def test_zero_net_extraction_fails(self):
        run = make_run(self.root, rcx_nets=0)
        self.assertEqual(self.check(self.status(run), "extraction"), FAIL)

    # ---- missing timing report -------------------------------------------
    def test_missing_finish_report_is_unknown(self):
        run = make_run(self.root, finish=False)
        out = self.status(run)
        self.assertEqual(self.check(out, "timing"), UNKNOWN)

    # ---- recovery ---------------------------------------------------------
    def _apply(self, rec, scope=None, after=None):
        import hashlib
        target = self.root / "config.mk"
        before = "export ADDITIONAL_LEFS = old\n"
        final = "export ADDITIONAL_LEFS = new\n"
        target.write_bytes(final.encode("utf-8"))
        after_hash = hashlib.sha256(final.encode("utf-8")).hexdigest()
        apply = {"phase": "verified", "approval_id": "AP-TEST", "operation_id": "op-test",
                 "before_sha256": hashlib.sha256(before.encode()).hexdigest(),
                 "after_sha256": after or after_hash,
                 "rerun_scope": scope or ["synth", "route"], "target": str(target)}
        (Path(rec["run_dir"]) / "evidence" / "approval_guard.json").write_text(
            json.dumps({"status": "PASS", "run_id": "fail",
                        "approval_id": "AP-TEST", "operation_id": "op-test",
                        "rerun_scope": scope or ["synth", "route"]}), encoding="utf-8")
        return apply

    def _recovery_inputs(self):
        base = self.status(make_run(self.root, name="base"))
        fail_dir = make_run(self.root, name="fail", stages_rc=2,
                            artifacts=False, drt_counts=())
        (fail_dir / "evidence" / "stage_synth.log").write_text(
            "No such file: missing_fakeram45_64x32.lib\n", encoding="utf-8")
        fail = verify_run(fail_dir, None)
        rec = self.status(make_run(self.root, name="rec"))
        return base, fail, rec

    def test_recovery_passes_when_scope_ran_and_marker_gone(self):
        base, fail, rec = self._recovery_inputs()
        apply = self._apply(rec)
        out = verify_recovery(base, fail, rec, approval_apply=apply,
                              targeted_marker="missing_fakeram")
        self.assertEqual(out["overall"], PASS, out)

    def test_recovery_fails_when_marker_still_present(self):
        base, fail, rec = self._recovery_inputs()
        (Path(rec["run_dir"]) / "evidence" / "stage_synth.log").write_text(
            "No such file: missing_fakeram45_64x32.lib\n", encoding="utf-8")
        apply = self._apply(rec)
        out = verify_recovery(base, fail, rec, approval_apply=apply,
                              targeted_marker="missing_fakeram")
        self.assertEqual(out["overall"], FAIL)

    def test_recovery_fails_when_scope_stage_missing(self):
        base, fail, rec = self._recovery_inputs()
        apply = self._apply(rec, scope=["synth", "floorplan", "route"])
        out = verify_recovery(base, fail, rec, approval_apply=apply,
                              targeted_marker="missing_fakeram")
        self.assertEqual(out["overall"], FAIL)

    def test_recovery_fails_without_approval_record(self):
        base, fail, rec = self._recovery_inputs()
        out = verify_recovery(base, fail, rec, approval_apply=None,
                              targeted_marker="missing_fakeram")
        self.assertEqual(out["overall"], UNKNOWN)

    def test_recovery_fails_when_baseline_is_broken(self):
        base = self.status(make_run(self.root, name="base", setup=5))
        fail = verify_run(make_run(self.root, name="fail", stages_rc=2,
                                   artifacts=False, drt_counts=()), None)
        rec = self.status(make_run(self.root, name="rec"))
        apply = self._apply(rec)
        out = verify_recovery(base, fail, rec, approval_apply=apply,
                              targeted_marker="missing_fakeram")
        self.assertEqual(out["overall"], FAIL)

    def test_failure_run_that_passes_is_not_a_recovery(self):
        base = self.status(make_run(self.root, name="base"))
        fail = self.status(make_run(self.root, name="fail"))
        rec = self.status(make_run(self.root, name="rec"))
        apply = self._apply(rec)
        out = verify_recovery(base, fail, rec, approval_apply=apply,
                              targeted_marker="missing_fakeram")
        self.assertEqual(out["overall"], FAIL)


if __name__ == "__main__":
    unittest.main(verbosity=2)
