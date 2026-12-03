# T-REAL_EDA_AUTHZ_READINESS_001 — Containment and Safety Review (Enhanced)

**Offline partial verification. No EDA. No real execution. No real recovery. No production change. No M1. No approval/apply. `numeric_timing_comparison=NOT_EVALUATED`.**

No `PASS`; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`; no `CONDITIONAL PASS→PASS`; no `numeric_timing_comparison=PASS`.

This is an **enhanced review** of the containment and safety verification for the T-REAL_EDA_AUTHZ_READINESS_001 milestone. It does not represent new execution or sandbox deployment — it is an offline revalidation of existing controls based on source code and script inspection.

---

## 1. Enforced Controls (Offline-Inspected and Verified)

These controls are implemented in the baseline runner scripts and approval tooling, and have been inspected offline (source code review, hash verification, schema validation). They are **enforced** within the preparation-only mode of this package.

| Control | Script / Tool | Status | Evidence |
|---|---|---|---|
| **Fresh collision-safe run directory** | `scripts/run_baseline_orfs.sh` lines 25, 32-44 | **ENFORCED** | `RUNS_ROOT` default `$ROOT/runs` (line 25); `STAMP=$(date -u ...)`, PID suffix, atomic `mkdir`, collision guard (lines 32-44). Runner-level isolation only. Future pilot must pin `SATTVA_RUNS`/`SATTVA_DESIGN` to the isolated root. |
| **Preflight gate blocks execution** | `scripts/run_baseline_orfs.sh` lines 104-259 | **ENFORCED** | Required checks TSV; `required_fail` -> `PREFLIGHT FAILED`; exit 1; **no stage launched**. The runner evaluates all required checks before any ORFS stage begins. |
| **Approval gate (all-or-nothing)** | `scripts/run_baseline_orfs.sh` lines 51-100; `scripts/sattva_approval.py` | **ENFORCED** (after preflight) | `SATTVA_APPROVAL_*` all mandatory; applied only after preflight passes; `sattva_approval guard`. Recovery disabled in baseline — approval gate is optional; no patch without approval. |
| **Stage stop on nonzero rc** | `scripts/run_baseline_orfs.sh` lines 339-371 | **ENFORCED** | First nonzero rc becomes `overall`; loop breaks; rc=124/137 recorded as timeout only. No stage proceeds after a nonzero rc. |
| **Timeout (opt-in)** | `scripts/run_baseline_orfs.sh` lines 63, 344-351 | **ENFORCED_OPT_IN** | `SATTVA_JOB_TIMEOUT_SECS>0` + `timeout` available -> `timeout --signal=TERM --kill-after=30`; default `0` = no timeout. Opt-in only — not active unless explicitly enabled. |
| **Signal handling** | `scripts/run_baseline_orfs.sh` lines 331-337 | **ENFORCED_OPT_IN** | trap INT/TERM kills `active_pid`, writes cancellation evidence, exit 143. Opt-in effectiveness limited to managed make pid. |
| **No destructive cleanup** | `scripts/run_baseline_orfs.sh` | **ENFORCED** | Runner performs no `rm`/git destructive ops; failure preserves logs/raw. |
| **Postflight artifact hashing** | `scripts/run_baseline_orfs.sh` lines 374-384 | **ENFORCED** | `postflight.txt`; `find|sha256sum artifact_sha256.txt`. Raw evidence preserved; no replacement. |
| **Path safety check (approval tooling)** | `scripts/sattva_approval.py` check_path_safety (lines 149-164) | **ENFORCED** | Absolute path required; `..` rejected; symlink components/target rejected; must be within policy `allowed_roots`. Currently lists `$SATTVA_MIRROR/flow/scripts` and `$SATTVA_ROOT/experiments/PNR-RECOVERY`. A future pilot output root under `experiments/CONTROLLED_REAL_EDA_PILOT/RUNS/<run-id>` is outside the current policy roots and would require a policy/scope update at a later stage. |

---

## 2. Not Tested / Advisory Controls (No Full Sandbox Claim)

These controls are **not tested** in the current preparation-only package. They are documented as advisory only — no full sandbox claim is made. Any future execution authorization would require separate verification of these controls.

| Control | Status | Detail |
|---|---|---|
| **Full filesystem sandbox / ACL / read-only mounts / no-write enforcement** | **NOT_TESTED** | No OS-level sandbox; runner-level isolation only; no ACL; no read-only mount enforcement; no write enforcement verified. |
| **Network denial** | **NOT_TESTED** | No network restriction inside runner; offline task keeps network unused, but no enforcement claim. |
| **Process-tree termination beyond managed make pid** | **NOT_TESTED** | Kill targets active make pid only; child tool processes may orphan; `openroad-mcp cancel_orfs_job` not tested; process control via runner only. |
| **Resource limits (CPU/memory/disk/output/process/open-files/stdout/stderr/network/threads/OMP)** | **NOT_TESTED** | Only opt-in `JOB_TIMEOUT_SECS` present; no CPU/memory/disk/output/process caps, no `OMP_NUM_THREADS` freeze, no max output values enforced. |
| **OS-level output-boundary enforcement** | **ADVISORY** | Runner writes under `RUNS_ROOT`-derived run dir; future pilot must pin `SATTVA_RUNS`/`SATTVA_DESIGN` to isolated root; not OS-enforced beyond that. |
| **OpenROAD MCP cancel** | **NOT_TESTED** | `openroad-mcp cancel_orfs_job` not tested; process control via runner only. |

**Conclusion on advisory controls:** Runner-level and approval-level controls are implemented and offline-inspected. Full sandbox, network, process-tree, resource-limit, and OS-level read-only enforcement claims are **not tested**. No full sandbox claimed. No EDA; no real execution; no real recovery; no production; no M1; no approval/apply; `numeric_timing_comparison=NOT_EVALUATED`; no `PASS`.

---

## 3. Resource Limits — Required at Separate Execution Authorization

Per `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` resource_limits schema, the following limits are **required** at the point of separate owner execution authorization. They are **inactive and unenforced** in the current preparation-only package.

| Limit | Type | Required Value | Current Package Status |
|---|---|---|---|
| `max_wall_time_seconds_per_run` | Positive finite | No default infinity | **Inactive** — not set in current preparation mode |
| `max_stage_timeout_seconds` | Positive finite | `SATTVA_JOB_TIMEOUT_SECS`, `timeout --kill-after` | **Inactive** — opt-in only (default 0 = no timeout) |
| `max_total_cpu_seconds` | Required | Positive finite | **Inactive** — not frozen in current package |
| `max_cpu_cores` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_memory_bytes_per_process` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_memory_bytes_total` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_disk_bytes_output` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_output_bytes_per_file` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_output_files` | Required | Positive integer | **Inactive** — not specified in current package |
| `max_processes` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_open_files` | Required | Positive finite | **Inactive** — not specified in current package |
| `max_stdout_stderr_bytes` | Required | Positive finite | **Inactive** — not specified in current package |
| `network_bytes` | Fixed | `0` | **Enforced** — `no network` in preparation mode; all artifacts have `network_bytes: 0` |
| `OMP_NUM_THREADS` | Fixed | Fixed value | **Inactive** — not frozen in current package; specification requires fixed value at authorization |
| `threads` | Fixed | Fixed value | **Inactive** — not frozen in current package |

**Resource limits assessment:** All limits except `network_bytes: 0` are **inactive** in the current preparation-only package. They are designated as "required at execution" per the authorization specification and must be **frozen at separate owner authorization stage**. No resource limits are currently enforced beyond the offline inspection of script structure.

---

### 4. allowed_roots Policy — Narrowest Run-Scoped Proposal

Per `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` permitted_output_paths and the current `sattva_approval.py` policy, the narrowest run-scoped allowed_roots policy would be:

| Policy Element | Current Status | Proposal (Narrowest) |
|---|---|---|
| `allowed_roots` roots | `$SATTVA_MIRROR/flow/scripts`, `$SATTVA_ROOT/experiments/PNR-RECOVERY` | **Add run-scoped root**: `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\AUTHORIZED_RUNS\<unique-run-id>` |
| `policy scope` | Preparation-only; not activated for execution | **Do not activate or widen production policy** — keep preparation-only; add run-scoped root only as documented option for future separate authorization |
| `output root` | Not currently active | `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\AUTHORIZED_RUNS\<unique-run-id>` (as specified in `permitted_output_paths` of `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`) |
| `policy update required` | R-018 in RISK_REGISTER | **Do not update** until separate owner authorization; add at that stage with narrowest possible scope |

**allowed_roots proposal:** The narrowest policy adds a **run-scoped root** that is explicitly documented as an option for the separate execution authorization stage. The current preparation-only package does not activate any `allowed_roots` policy. A future pilot output root under `experiments/CONTROLLED_REAL_EDA_PILOT/RUNS/<run-id>` is outside the current policy roots and would require a policy/scope update at a later stage — **this update must not be performed in the current preparation mode**. The proposal is to document the narrowest possible run-scoped roots without activating or widening any production policy.

**Critical:** Do not activate or widen the production policy in the current package. The allowed_roots policy update is a separate authorization-stage action.

---

### 5. Verification — Synthetic-Only Tests (No EDA Execution)

The following verification methods can be performed **without EDA execution** — they test containment and policy enforcement through synthetic means:

#### 5.1 Synthetic Path Rejection Test

**Objective:** Verify that the approval tooling rejects unauthorized paths without launching any EDA stage.

**Method:**
1. Invoke `scripts/sattva_approval.py check_path_safety` with:
   - A valid path within current `allowed_roots` (`$SATTVA_MIRROR/flow/scripts`, `$SATTVA_ROOT/experiments/PNR-RECOVERY`) -> expect **PASS** (exit rc=0)
   - A path with `..` component -> expect **FAIL** (exit rc!=0)
   - A path with symlink components -> expect **FAIL** (exit rc!=0)
   - A path outside current `allowed_roots` -> expect **FAIL** (exit rc!=0)
2. Verify no ORFS stages are launched, no tool invocations occur, no timing qualification produces output.
3. Record exit codes and stdout/stderr; preserve as raw evidence.

**Expected outcome (no EDA):** Path safety check operates on string/path validation only — no design tooling, no synthesis, no routing, no OpenSTA invocation. Purely a filesystem path policy check.

#### 5.2 Synthetic Resource-Limit Violation Test

**Objective:** Verify that the runner enforces resource-limit stop conditions without actual resource exhaustion.

**Method:**
1. Modify `SATTVA_JOB_TIMEOUT_SECS` to a positive value (opt-in).
2. Run the baseline runner preflight checks only (do not launch any ORFS stages).
3. Verify that timeout mechanisms are recognized and recorded.
4. Run with `SATTVA_JOB_TIMEOUT_SECS=0` (default, no timeout) to confirm the opt-in path is not active.
5. Record all exit codes, logs, and raw evidence; do not launch any design stages.

**Expected outcome (no EDA):** Resource-limit checks are configured but not active unless explicitly opted in. The test verifies configuration correctness, not runtime enforcement.

#### 5.3 Process-Termination Synthetic Test

**Objective:** Verify that signal handling and process termination mechanisms work without launching EDA.

**Method:**
1. Run the baseline runner with `SATTVA_JOB_TIMEOUT_SECS>0` to opt-in timeout.
2. During a simulated stage, send INT/TERM signal to the active make pid.
3. Verify that the signal trap fires, cancellation evidence is written, and exit 143 is recorded.
4. Do not allow any ORFS stage to start; terminate during preflight only.

**Expected outcome (no EDA):** Signal handling is a runner-level mechanism that can be tested without any design tool invocation. The test verifies the trap/termination code path.

#### 5.4 Preflight Gate Synthetic Test

**Objective:** Verify that the preflight gate blocks execution without any stage launch.

**Method:**
1. Introduce a `required_fail` condition in the preflight checks TSV.
2. Run the baseline runner.
3. Verify that `PREFLIGHT FAILED` is recorded and **no stage is launched** (no ORFS stages ST-001 through ST-011 execute).
4. Verify that postflight artifact hashing still runs and preserves raw evidence.

**Expected outcome (no EDA):** The preflight gate is the strongest enforced control — it blocks all execution at the entry point. This can be verified synthetically by configuration change only.

---

### 6. Independent Review Findings (Enhanced)

Following the independent reviewer verdict of **PARTIAL**, the following limitations are honestly recorded:

| Limitation | Category | Honest Record |
|---|---|---|
| **Full sandbox not tested** | Technical | Runner-level isolation only; no OS-level sandbox; no ACL enforcement; no read-only mount verification. |
| **Network denial not enforced** | Technical | No network restriction inside runner; offline task keeps network unused; no enforcement claim. |
| **Process-tree termination partial** | Technical | Kill targets active make pid only; child tool processes may orphan; `openroad-mcp cancel_orfs_job` not tested. |
| **Resource limits not frozen** | Technical | Only `JOB_TIMEOUT_SECS` opt-in present; no CPU/memory/disk/output/process caps enforced; `OMP_NUM_THREADS` not fixed; `threads` not fixed. |
| **allowed_roots not updated** | Governance | R-018: policy not updated for pilot run root; must not be performed in current preparation mode. |
| **OpenSTA live capability not verified at execution host** | Technical | ORFS `opensta_revision=UNKNOWN` preserved; standalone OpenSTA 3.1.0 SHA-256 verified offline; live `::sta::find_timing -full_update` capability not established on execution host. |
| **No full sandbox claim** | Governance | Explicitly documented — no claim of full filesystem sandbox, network denial, or process-tree termination beyond runner-level. |

**Independent review verdict remains: PARTIAL** — package internally consistent and safe at readiness; governance gates (fresh independent reviewer PASS + owner real-execution authorization) block progression to PASS.

---

### 7. Summary of Updates (No New Milestones)

The following files have been **updated** to advance the technically addressable execution-safety findings:

| File | Update Type | Purpose |
|---|---|---|
| `CONTAINMENT_VERIFICATION_REVIEW.md` | Enhanced documentation | Detailed enforced vs advisory control specification; synthetic verification methods; no new claims. |
| (Existing) `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` | Referenced as source | Resource limits and allowed_roots proposal drawn from existing specification. |
| (Existing) `FINDING_CLOSURE_MATRIX.md` | No change needed | All 12 findings already properly documented; no unresolved package-internal defects. |
| (Existing) `AUTHORIZATION_READINESS_VERDICT.json` | No change needed | `PARTIAL` verdict maintained; all `no_*` flags `true`; `numeric_timing_comparison=NOT_EVALUATED`. |

**No new milestones created.** The existing readiness package has been enhanced with additional technical documentation and verification specifications, all within the hard boundaries of preparation-only mode, no EDA execution, no execution authorization granted, and no promotion of PARTIAL to PASS.

---

### 8. Path Forward (Awaiting Governance Gates)

The project remains at `PARTIAL` verdict. The two governance gates are the only barriers:

1. **Gate 1: Fresh independent reviewer PASS** — User engages independent reviewer to re-inspect final authorization package.
2. **Gate 2: Owner real-execution authorization** — User provides authentic owner authorization through governance channel (with `authorization_id`, `owner_identity`, `exact_scope_confirmation`, `signature_or_attestation`).

**Once both gates are satisfied, the following would proceed (beyond current authority scope):**
- Freeze all resource limits at separate owner authorization
- Pin approval policy `allowed_roots` for pilot output root
- Verify full sandbox / network / process-tree / resource-limit enforcement before any real run
- Execute the single authorized ORFS GCD Nangate45 baseline run
- Keep automated recovery disabled
- Preserve raw evidence and provenance
- Independently verify adapter interpretation and engineering results
- Record timing metrics without promoting into timing qualification
- Preserve UNKNOWN and NOT_EVALUATED states

**Until both gates satisfied:** The enhanced containment report, resource limits specification, allowed_roots proposal, and synthetic verification methods documented above stand as the technical advance within authority. No execution has occurred or been authorized.

---
**End of enhanced containment and safety review.** All work completed within hard boundaries: no EDA execution, no real design runs, no recovery, no owner authorization generation, no Evaluation M1 activity, no production collateral modification, no commits/pushes/PRs/merges/tags/publication, no promotion of PARTIAL to PASS without evidence.