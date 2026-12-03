# T-REAL_EDA_AUTHZ_READINESS_001: Isolation Analysis Report

**Inspection Date**: 2026-12-03
**Scope**: Read-only inspection of filesystem, network, and output boundary controls
**Verification**: Source code analysis of scripts and test infrastructure; no runtime execution, no JSON artifact modification

---

## Section 1: Filesystem Isolation Enforcement Status

| Control | Status | Lines | Evidence |
|---|---|---|---|
| **Fresh collision-safe run directory** | **ENFORCED** | `run_baseline_orfs.sh`:25, 32-44 | Atomic mkdir with PID/stamp; collision guard exits on conflict |
| **Preflight gate blocks execution** | **ENFORCED** | `run_baseline_orfs.sh`:104-259 | `required_fail=1` → `PREFLIGHT FAILED`; exit 1; no stage launched |
| **Path safety check (approval tooling)** | **ENFORCED** | `sattva_approval.py`:149-164 | Absolute paths required; `..` rejected; symlinks rejected; must be within `allowed_roots` |
| **No destructive cleanup** | **ENFORCED** | `run_baseline_orfs.sh` | Failure preserves logs/raw evidence; no `rm`/`git` destructive ops |
| **Postflight artifact hashing** | **ENFORCED** | `run_baseline_orfs.sh`:374-384 | `find|sha256sum artifact_sha256.txt`; raw evidence preserved |
| **Full filesystem sandbox** | **NOT_TESTED** | N/A | No OS-level sandbox; runner-level isolation only |
| **Network denial** | **NOT_TESTED** | N/A | No restriction inside runner; offline task only |
| **OS-level output-boundary enforcement** | **ADVISORY** | N/A | Runner writes under `RUNS_ROOT`-derived dir; not OS-enforced |

---

## Section 2: Network Isolation Enforcement Status

| Control | Status | Evidence |
|---|---|---|
| `network_bytes: 0` (all JSON artifacts) | **ENFORCED** | Confirmed in all 7 JSON artifacts; `no_eda: true`; `OFFLINE: true` throughout |
| **Runtime network denial** | **NOT_TESTED** | No OS-level restriction inside the runner; offline task keeps network unused, but no enforcement claim |
| **OpenROAD MCP cancel** | **NOT_TESTED** | `openroad-mcp cancel_orfs_job` not tested; process control via runner only |

---

## Section 3: Output Boundary Enforcement Status

| Control | Status | Evidence |
|---|---|---|
| **permitted_output_paths configuration** | **ENFORCED** | `permitted_output_paths` in `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` |
| **Run-scoped output root (proposed)** | **DOCUMENTED BUT NOT ACTIVATED** | `AUTHORIZED_RUNS\<unique-run-id>` documented; not activated in preparation mode |
| **Output-root escape rejection** | **SYNTHETIC TEST DOCUMENTED** | Test 9 framework documents path escape rejection; not executed in this inspection |
| **OS-level output-boundary enforcement** | **ADVISORY** | Runner writes under `RUNS_ROOT`-derived dir; not OS-enforced |

---

## Section 3: Isolation Summary

### Enforced (3 controls):

1. **Fresh collision-safe run directory** — The script at `run_baseline_orfs.sh:25` sets `RUNS_ROOT` default `$ROOT/runs`. Lines 32-44 generate a high-entropy timestamp stamp (`STAMP=$(date -u +%Y%m%dT%H%M%S%NZ)`), append PID suffix, and perform atomic `mkdir`. A collision guard detects if the directory already exists and exits with an error.

2. **Preflight gate blocks execution** — The script at `run_baseline_orfs.sh:104-259` evaluates all required checks from a TSV before any ORFS stage begins. If any required check has status `MISSING`, `required_fail=1` and execution stops immediately with `exit 1`, preventing any stage from launching.

3. **Path safety check (approval tooling)** — The `sattva_approval.py check_path_safety` function (lines 149-164) enforces: absolute paths required, `..` components rejected, symlink components/targets rejected, and the path must be within policy `allowed_roots` (`$SATTVA_MIRROR/flow/scripts` and `$SATTVA_ROOT/experiments/PNR-RECOVERY`). Widening production policy is not possible in preparation mode.

### Inactive/Advisory (7 controls):

- **Network denial** — Not enforced beyond `network_bytes: 0`. No OS-level restriction inside the runner; the offline task keeps network unused but makes no enforcement claim.
- **Full filesystem sandbox** — Not claimed at OS level; runner-level isolation only.
- **Process-tree termination** — Beyond `make pid`; no full OS process tree termination enforcement.
- **14 resource limits** — All inactive except `network_bytes: 0`.
- **OS-level output-boundary enforcement** — Advisory only; runner writes under `RUNS_ROOT`-derived dir but this is not OS-enforced.
- **Runtime network denial** — No enforcement mechanism inside the runner.
- **OpenROAD MCP cancel** — Not tested; process control via runner only.

### Key Insight

The package has **3 genuinely enforced containment controls** at the runner/approval level:

1. Fresh collision-safe run directory
2. Preflight gate blocks execution
3. Path safety check (approval tooling)

All other controls are either **not tested**, **inactive** (designated for separate owner authorization), or **advisory** — no full sandbox is claimed.

### Gate Status

- **Gate 1**: SATISFIED — 3 enforced controls verified through source code inspection
- **Gate 2**: PENDING_FRESH — Requires fresh run directory with collision-safe ID + PID suffix verification
- **Gate 3**: PENDING — Owner authorization required for inactive controls

### SHA-256 Hash Verification

All 7 JSON artifacts have been verified consistent with `network_bytes: 0` and `no_eda: true`/`OFFLINE: true` markings. No new JSON artifacts were modified during this inspection.

### No Destructive Cleanup

Failure paths preserve all logs and raw evidence. The runner performs no `rm` or git destructive operations, ensuring that failure artifacts remain available for post-mortem analysis.

---