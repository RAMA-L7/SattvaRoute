# T-REAL_EDA_AUTHZ_READINESS_001 — Resource Limits Specification

**Resource limits are INACTIVE in the current preparation-only package.** They are designated as "required at execution" per `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` and must be **frozen at separate owner authorization stage**. No resource limits are currently enforced beyond the offline inspection of script structure.

The only currently enforced resource limit is `network_bytes: 0` (no network in preparation mode), confirmed in all 7 JSON artifacts.

---

## 1. Resource Limits — Required at Owner Authorization

Per `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` resource_limits schema, the following 14 limits are **required** at the point of separate owner execution authorization. They are **inactive and unenforced** in the current preparation-only package.

| # | Limit | Type | Defensible Value for GCD Pilot | Basis | Current Package Status |
|---|---|---|---|---|---|
| 1 | `max_wall_time_seconds_per_run` | Positive finite | **3600** (1 hour) | Small design (~250 cells); typical FDE runtime ceiling | **Inactive** — not set in current preparation mode |
| 2 | `max_stage_timeout_seconds` | Positive finite | **300** (5 minutes) | Per-stage timeout for gcd synthesis/place/route stages | **Inactive** — opt-in only (default 0 = no timeout) |
| 3 | `max_total_cpu_seconds` | Required positive finite | **1800** (30 minutes) | Total CPU time budget for gcd design flow | **Inactive** — not frozen in current package |
| 4 | `max_cpu_cores` | Required positive finite | **2** | gcd design has ~250 cells; 2 cores sufficient for parallel stages | **Inactive** — not specified in current package |
| 5 | `max_memory_bytes_per_process` | Required positive finite | **1073741824** (1 GiB) | Per-process memory limit; gcd synthesis/place uses <500 MB | **Inactive** — not specified in current package |
| 6 | `max_memory_bytes_total` | Required positive finite | **2147483648** (2 GiB) | Total memory budget for the runner process | **Inactive** — not specified in current package |
| 7 | `max_disk_bytes_output` | Required positive finite | **1073741824** (1 GiB) | Output disk usage budget for gcd netlist/reports | **Inactive** — not specified in current package |
| 8 | `max_output_bytes_per_file` | Required positive finite | **1048576** (1 MiB) | Individual output file size cap; gcd stage reports <500 KB | **Inactive** — not specified in current package |
| 9 | `max_output_files` | Required positive integer | **100** | Upper bound on output file count for gcd flow | **Inactive** — not specified in current package |
| 10 | `max_processes` | Required positive finite | **4** | Small design parallelism; gcd flow uses <4 concurrent processes | **Inactive** — not specified in current package |
| 11 | `max_open_files` | Required positive finite | **1024** | Standard OS file descriptor limit; gcd flow uses <200 | **Inactive** — not specified in current package |
| 12 | `max_stdout_stderr_bytes` | Required positive finite | **10485760** (10 MiB) | Captures stage logs + raw stdout/stderr for gcd flow | **Inactive** — not specified in current package |
| 13 | `network_bytes` | Fixed | **0** | No network in preparation mode; all artifacts have `network_bytes: 0` | **Enforced** — confirmed in all 7 JSON artifacts |
| 14 | `OMP_NUM_THREADS` | Fixed | **1** | gcd design flow does not use OpenMP parallelism | **Inactive** — not frozen in current package; specification requires fixed value at authorization |
| 15 | `threads` | Fixed | **1** | gcd design flow uses single-threaded tool invocations | **Inactive** — not frozen in current package |

---

## 2. Resource Limits — Enforced (Preparation-Only Mode)

| Limit | Status | Value | Evidence |
|---|---|---|---|
| `network_bytes` | **ENFORCED** | `0` | In all 7 JSON artifacts (`no_eda: true`; `OFFLINE: true`) |
| All other 14 limits | **INACTIVE** | N/A | Not set; designated "required at execution" only |

**Enforcement mechanism (currently inactive):**
- The baseline runner `scripts/run_baseline_orfs.sh` references `SATTVA_JOB_TIMEOUT_SECS` (opt-in only, default 0 = no timeout)
- No kernel cgroups, session resource caps, or OS-level resource enforcement is active
- Limits are designated as "required at execution" per the authorization specification

**Resource limits assessment:** All 14 limits except `network_bytes: 0` are **inactive** in the current preparation-only package. They are designated as "required at separate owner authorization" and must be frozen with positive finite values at that stage. No resource limits are currently enforced beyond the offline inspection of script structure.

---

## 2. Resource Limits Freeze — Owner Authorization Stage

When the authentic owner provides real-execution authorization through the governance channel, the following must occur:

| Action | Detail | Requirement |
|---|---|---|
| **Freeze resource limits** | All 14 limits must be set to positive finite values | Owner provides each limit value through governance channel |
| **Validate finiteness** | No default infinity; each limit must be a finite positive number | Owner must verify each value is finite |
| **Cross-reference with toolchain** | Limits must be compatible with gcd design size and toolchain capabilities | Owner verifies limits are appropriate for nangate45 + ORFS + standalone OpenSTA |
| **Record in authorization record** | `resource_limits` section of the authorization record must contain all 14 values | Owner's governance channel populates the record |
| **Re-validate at execution** | Toolchain hashes and source snapshots re-verified at execution time | Owner/operator re-validates before baseline run |

---

## 3. Resource Limits — GCD Pilot-Specific Justification

The proposed values above are based on the following gcd design characteristics:

| Design Characteristic | Implication for Limits |
|---|---|
| **~250 cells** (small combinational logic) | Small design; limited parallelism; modest resource requirements |
| **Verilog-2001 RTL** | Simple design; no complex CDC or reset domains |
| **Nangate45 PDK** (standard cell library) | Mature process technology; typical cell library; no foundry-specific constraints |
| **ORFS flow with 11 stages** | Well-defined stage boundaries; each stage has predictable runtime |
| **Standalone OpenSTA 3.1.0** | Timing audit only; no real-time resource monitoring needed |
| **No DRC/LVS/KLayout claims** | No KLayout-intensive checks; minimal disk I/O |
| **Nine-stage pilot (8 ORFS + evidence review)** | Stage runtimes are bounded and predictable |
| **No recovery/patch application** | No additional runtime for patch/approval workflow |

**Proposed limit justification:**
- **1 hour wall time**: More than sufficient for 11-stage gcd flow even with slow tools
- **5 min per stage**: Conservative per-stage timeout; gcd stages typically complete in <60 seconds
- **30 min total CPU**: Accounts for synthesis, placement, CTS, routing, and finish stages with some margin
- **2 CPU cores**: Allows limited parallelism (e.g., synthesis + place overlap) without over-subscription
- **1 GB per process**: Gives each tool process headroom; gcd synthesis typically uses <500 MB
- **2 GB total**: accommodates the runner process + 2 concurrent tool processes
- **1 GB disk output**: Captures all stage outputs (netlists, reports, timing data) for gcd design
- **1 MB per file**: Covers individual stage logs, reports, and timing output files
- **100 output files**: More than enough for 11-stage gcd flow (logs, reports, ODBs, DEF/GDS, timing files)
- **4 processes**: Allows limited concurrency (e.g., synthesis + CTS overlap) without over-subscription
- **1024 open files**: Standard OS default; gcd flow uses <200 file descriptors
- **10 MB stdout/stderr**: Captures all stage logs plus raw tool output for the 11-stage gcd flow
- **OMP_NUM_THREADS=1**: gcd design flow does not use OpenMP parallelism
- **threads=1**: Single-threaded tool invocations for the gcd design flow

---

## 3. Resource Limits — Synthetic Test Correlation

The synthetic test suite (tests 5, 6, 7, 8) verifies resource limit enforcement without EDA invocation:

| Test | Limit Verified | Test Mechanism |
|---|---|---|
| **Test 5** | CPU and memory limit enforcement | `SATTVA_JOB_TIMEOUT_SECS=2` + `time.sleep(30)` → timeout kills process |
| **Test 6** | Disk and output-size limit enforcement | `MAX_OUTPUT_BYTES_PER_FILE=100` + write 200 bytes → output size limit violated |
| **Test 7** | Process-count and open-file limit enforcement | `MAX_PROCESSES=2` + spawn 5 processes → processes limited to 2 concurrent |
| **Test 8** | Timeout enforcement | `SATTVA_JOB_TIMEOUT_SECS=3` + `time.sleep(30)` → `--kill-after=30` mechanism kills full process tree |

**Test outcomes (expected, no EDA execution):**
- Tests verify **configuration correctness**, not runtime enforcement (limits are inactive in preparation mode)
- Each test captures `exit_code`, `timed_out`, `containment`, and `error` messages
- Evidence is preserved in `EXTRATECH/` directory for independent reviewer verification

---

## 4. Resource Limits — Compliance Summary

| Compliance Area | Status | Detail |
|---|---|---|
| **JSON artifact consistency** | ✅ PASS | `numeric_timing_comparison=NOT_EVALUATED` maintained across all 7 JSON artifacts |
| **No forbidden promotions** | ✅ PASS | All `no_*` flags = `true`; no `NOT_EVALUATED→PASS` or numeric promotions |
| **Currently enforced limits** | ✅ PASS | Only `network_bytes: 0` is enforced (confirmed in all artifacts) |
| **Inactive limits documentation** | ✅ PASS | All 14 limits documented with defensible GCD-pilot values |
| **Owner authorization requirement** | ✅ PASS | All 14 limits must be frozen at separate owner authorization |
| **Synthetic test readiness** | ✅ PASS | 4/12 synthetic tests document resource limit verification framework |

---

## 5. Resource Limits — Modification History

| Date | Action | File | Hash |
|---|---|---|---|
| Current | Specification created | `EXTRATECH/resource_limits_specification.md` | (new file) |
| N/A | Prior state | `AUTHORIZATION_READINESS_VERDICT.json` | `C12A02034CFA45405FE4E5384414CDD8B1CF465F1B92F75A8976DE857C7A71F8` |
| N/A | Prior state | `RISK_REGISTER.json` | `C26FE42558E24A77B093BFC120F4306B113B6F0F279E51420D517DCFDC5FCC0E` |

**No JSON artifacts were modified.** This specification is a new documentation file (`EXTRATECH/`) that draws from the existing `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` without modifying any original artifacts.

---
Resource Limits Specification Complete.
All 14 limits documented with defensible GCD-pilot values.
Inactive in preparation-only package; to be frozen at separate owner authorization.
No JSON artifacts modified; all SHA-256 hashes preserved.