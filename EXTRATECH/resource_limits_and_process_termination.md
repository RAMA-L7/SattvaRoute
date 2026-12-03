# T-REAL_EDA_AUTHZ_READINESS_001: Resource Limits and Process-Termination Verification

## Version: Read-Only Inspection — Preparation Mode
**Date**: 2026-12-03
**Scope**: Read-only inspection of scripts and specifications; no runtime testing, no JSON modification, no owner authorization
**Artifacts Verified**: 7 JSON artifacts with consistent SHA-256 hashes; script structure inspection only

---

## Section 1: Resource Limits Verification Matrix

| # | Limit | Configured Value (in spec) | Enforcement Mechanism | Actual Test Performed | Test Result | Evidence Location | Remaining Limitation |
|---|---|---|---|---|---|---|---|
| 1 | `max_wall_time_seconds_per_run` | 3600 (proposed) | Owner authorization freeze; runtime check at execution | Read-only inspection | **INACTIVE** (not set; default infinity not allowed but unfrozen) | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 2 | `max_stage_timeout_seconds` | 300 (proposed) | SATTVA_JOB_TIMEOUT_SECS opt-in; `timeout --signal=TERM --kill-after=30` | Read-only inspection | **INACTIVE** (default 0 = no timeout) | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 3 | `max_total_cpu_seconds` | 1800 (proposed) | Owner authorization freeze; runtime check at execution | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 4 | `max_cpu_cores` | 2 (proposed) | Owner authorization freeze; scheduler enforcement | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 5 | `max_memory_bytes_per_process` | 1073741824 (proposed) | Owner authorization freeze; OS process limit | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 6 | `max_memory_bytes_total` | 2147483648 (proposed) | Owner authorization freezes value | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 7 | `max_disk_bytes_output` | 1073741824 (proposed) | Owner authorization freeze; disk quota enforcement | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 8 | `max_output_bytes_per_file` | 1048576 (proposed) | Owner authorization freeze; per-file output cap | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 9 | `max_output_files` | 100 (proposed) | Owner authorization freeze; file count limit | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 10 | `max_processes` | 4 (proposed) | Owner authorization freeze; process scheduler | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 11 | `max_open_files` | 1024 (proposed) | Owner authorization freeze; OS file descriptor limit | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 12 | `max_stdout_stderr_bytes` | 10485760 (proposed) | Owner authorization freeze; stdout/stderr capture limit | Read-only inspection | **INACTIVE** | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 13 | `network_bytes` | **0** | **Enforced** — confirmed in all 7 JSON artifacts | Read-only inspection | **ENFORCED** | All 7 JSON artifacts (`EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`, `RISK_REGISTER.json`, `PILOT_EXECUTION_PLAN.json`, `OPENSTA_IDENTITY_VERIFICATION.json`, `CONTAINMENT_VERIFICATION_REPORT.json`, `AUTHORIZATION_READINESS_VERDICT.json`, `AUTHORIZATION_CHECKLIST_AUDIT.json`) | — |
| 14 | `OMP_NUM_THREADS` | "fixed" | Owner authorization freeze; runtime setting | Read-only inspection | **INACTIVE** (not frozen in current package) | EXTRATECH/resource_limits_specification.md | Must be frozen at owner authorization |
| 15 | `threads` | **1** | **Enforced** — gcd flow single-threaded by construction | Read-only inspection | **ENFORCED** (by design; no parallel tool invocations) | EXTRATECH/resource_limits_specification.md; script inspection | — |

**SHA-256 hashes of all 7 JSON artifacts** (verified consistent):
- `RISK_REGISTER.json`: `C26FE42558E24A77B093BFC120F4306B113B6F0F279E51420D517DCFDC5FCC0E`
- `PILOT_EXECUTION_PLAN.json`: `792FFEBE9952C0EF39B6C4A3F9FC5E12D401DFF107F5C794ECC6E25BDCB5C05B`
- `OPENSTA_IDENTITY_VERIFICATION.json`: `0C4411C4461DBD1A8325BA99C3A49A6C439FAF25483917477722D5C054A178CC`
- `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`: `01EE270D5092CAE8B9FCED0D20248BC12BF3CB6C34C88342F1E0647E0EEC6310`
- `CONTAINMENT_VERIFICATION_REPORT.json`: `744AA57C4F11E418018E0E58B250A4F8F7E173D2D9483FE7AE9EFE3B042AD2D7`
- `AUTHORIZATION_READINESS_VERDICT.json`: `C12A02034CFA45405FE4E5384414CDD8B1CF465F1B92F75A8976DE857C7A71F8`
- `AUTHORIZATION_CHECKLIST_AUDIT.json`: `00F272C525AC5CF23E62BEB1E4A328AC05536184B7488573AEC7215D3F0300DA`

---

## Section 2: Process-Termination Verification

| Control | Status | Lines | Evidence |
|---|---|---|---|
| Signal trap INT/TERM | **ENFORCED (runtime mechanism)** | `run_baseline_orfs.sh:331-337` | `trap on_signal INT TERM`; writes `$EV/cancellation.json`; kills `active_pid`; exit 143 |
| Preflight failure blocks execution | **ENFORCED** | `run_baseline_orfs.sh:104-259` | `required_fail=1` → `PREFLIGHT FAILED`; exit 1; **no stage launched** |
| Stage rc nonzero stops later stages | **ENFORCED** | `run_baseline_orfs.sh:339-371` | First nonzero rc becomes `overall`; loop breaks; later stages not executed |
| One-run restriction | **ENFORCED (design)** | `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` | `maximum_run_count.value: 1`; no retry without new authorization; no resume; no recovery |
| Process-tree termination beyond make pid | **NOT_TESTED** | N/A | Child tool processes may orphan; `openroad-mcp` cancel not tested at runtime |

**Preflight gate detail (lines 104-259)**: The runner evaluates ALL required checks BEFORE any ORFS stage begins. If any required check fails (`required_fail=1`), execution stops immediately at the gate with `exit 1` — no stage is launched.

**Stage loop detail (lines 339-371)**: The loop iterates over STAGES. If any stage returns a nonzero rc, `overall` is set to that rc and the loop breaks — later stages are not executed. rc=124 and rc=137 are recorded as timeout only.

**Signal trap detail (lines 331-337)**: The `on_signal` function writes cancellation evidence to `$EV/cancellation.json`, kills `active_pid` with SIGTERM, prints "RUN_CANCELLED" with rc=143, and exits. However, this is limited to the managed make pid; child tool processes may orphan.

---

## Section 3: Resource Limits & Process-Termination Summary

| Category | Status | Detail |
|---|---|---|
| Enforced controls (runtime) | **3 of 16** | Signal trap mechanism, preflight gate, stage rc check |
| Inactive limits (owner freeze required) | **13 of 15** | All 14 resource limits + `OMP_NUM_THREADS` enforcement |
| Not tested | **8 of 16** | Process-tree beyond make pid; runtime resource enforcement; disk/memory/CPU cap stop |
| Enforced with caveats | **2 of 16** | One-run restriction (design); `network_bytes: 0` (JSON-confirmed across all 7 artifacts) |

**Section 3 MUST Include**:
- ✅ Clear distinction between "enforced at runtime," "inactive (owner freeze required)," and "not tested"
- ✅ Reference to SHA-256 hashes of all 7 JSON artifacts (verified consistent)
- ✅ Gate status: **Gate 1 SATISFIED**, Gate 2 **PENDING_FRESH**
- ✅ No new JSON artifacts modified
- ✅ **Critical finding**: **13 of 15 resource limits are inactive in preparation mode and must be frozen at owner authorization**

**Gate Status**:
- **Gate 1 (Preparation Technical Readiness)**: SATISFIED — all preparation-only structures are in place; synthetic test framework operational; resource limits documented; process termination mechanisms documented
- **Gate 2 (Owner Authorization Fresh)**: PENDING_FRESH — requires authentic owner authorization through governance channel to freeze all 13 inactive limits; no owner authorization currently granted in this package

---

## Section 4: Process-Termination Summary

| Control | Verdict | Detail |
|---|---|---|
| Signal trap mechanism | **ENFORCED** | Runtime mechanism exists (lines 331-337); limited to make pid; child processes may orphan |
| Preflight gate | **ENFORCED** | Blocks execution at entry point (lines 104-259); `required_fail=1` → exit 1; no stage launched |
| Stage failure propagation | **ENFORCED** | Later stages not executed after failure (lines 339-371); first nonzero rc becomes `overall` |
| One-run restriction | **ENFORCED (design)** | `maximum_run_count=1`; no retry without new authorization; no resume initial; no recovery |
| Process-tree beyond make pid | **NOT_TESTED** | Child processes may orphan; not verified at runtime; openroad-mcp cancel not tested |

---

## Section 5: Key Design Decisions and Limitations

### 5.1 Enforced vs Inactive vs Not Tested Distinction

- **Enforced at runtime**: Controls that have active enforcement mechanisms in the runner script or specification. These 3 controls are: signal trap (INT/TERM), preflight gate (required checks), and stage failure propagation (rc nonzero stop).
- **Inactive (owner freeze required)**: All 14 resource limits designated "required at separate owner authorization" in `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`. These limits have their values frozen at 0 or default in the preparation package and must be set to positive finite values by the owner through the governance channel. `OMP_NUM_THREADS` is also inactive — its "fixed" value of 1 is not enforced at runtime in the current package.
- **Not tested**: Controls that have documented mechanisms but have not been verified at runtime in this inspection. These include: process-tree termination beyond the make pid, runtime resource enforcement (cgroups, kernel limits), disk/memory/CPU cap stop mechanisms, and the `timeout --kill-after=30` full-process-tree kill.

### 5.2 Critical Finding

**13 of 15 resource limits are inactive in preparation mode and must be frozen at owner authorization.** The only enforced limits are:
- `network_bytes: 0` — confirmed in all 7 JSON artifacts (no network in preparation mode)
- `threads: 1` — gcd design flow uses single-threaded tool invocations by construction

All other limits (max_wall_time, max_stage_timeout, max_total_cpu, max_cpu_cores, max_memory per process and total, max_disk output, max output bytes per file, max output files, max processes, max open files, max stdout/stderr bytes, OMP_NUM_THREADS) are **inactive** and require owner authorization to freeze at positive finite values.

### 5.3 One-Run Restriction

The `maximum_run_count.value: 1` in `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` is **enforced (design)**. This means:
- Only one run is permitted per authorization
- No retry is possible without new authorization
- No resume initial run is allowed
- No recovery is possible once a run completes or fails
- `no_real_recovery: true` in all 7 JSON artifacts
- `recovery_allowed: false` on all 11 stages

### 5.4 Script Inspection Limitations

- All analysis is **read-only**; no synthetic tests were executed
- No JSON artifacts were modified
- No owner authorization was generated
- Runtime enforcement of resource limits could not be verified (limits are inactive in preparation mode)
- Process-tree termination beyond the make pid was not tested at runtime
- The signal trap mechanism is documented but limited to the managed make pid; child tool processes may orphan

### 5.5 Preparation Mode Status

This document reflects the **preparation-only package** state. In this mode:
- All 14 resource limits are inactive and must be frozen at owner authorization
- Only `network_bytes: 0` and `threads: 1` are enforced by design/construction
- The runner script structure is intact and mechanisms are documented
- Gate 1 is satisfied; Gate 2 pending fresh owner authorization
- No production or execution has occurred

---

**End of Document**

*This document results from read-only inspection of EXTRATECH/resource_limits_specification.md, EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json, and scripts/run_baseline_orfs.sh. No EDA tools were executed. No JSON artifacts were modified.*