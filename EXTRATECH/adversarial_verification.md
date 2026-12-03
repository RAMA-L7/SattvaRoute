# Adversarial Verification Report
## T-REAL_EDA_AUTHZ_READINESS_001

**Agent**: Subagent 5 - Adversarial Verification Challenger
**Date**: Thu Dec 03 2026
**Scope**: Read-only inspection of containment implementation
**Verification Type**: AI-only verification, not external independent certification

---

## Section 1: Claim-by-Claim Challenge Results

| Claim | Status | Evidence | Adjudication |
|---|---|---|---|
| **Filesystem write restrictions: `check_path_safety` rejects `..` traversal** | **INACTIVE** | `sattva_approval.py:149-164` — `check_path_safety` checks `if ".." in parts` on raw path parts before `resolve()`. On Windows, mixed slashes (`C:\SattvaRoute\..\Windows\System32`) still have `..` in parts, so this is caught. However, the check occurs BEFORE `target.resolve()` at line 162, meaning a path like `C:\SattvaRoute\.` (dot-dot-concealed) or encoded traversal could potentially slip through if `..` is not literally in `parts`. The `resolve()` at line 162 normalizes the path, but the initial `..` string check is the primary guard. **Missing**: No test for encoded traversal (e.g., `%2e%2e`, Unicode normalization, case-variant `..`). **Evidence**: Line 154: `if ".." in parts: raise ApprovalError(f"path traversal rejected: {target}")` — only catches literal `..` in parts, not encoded or normalized forms. | **INACTIVE**: Claim documented but requires owner authorization freeze to verify runtime bypass paths. The string-level `..` rejection is effective for literal traversal but the design does not account for encoding/decoding bypasses. |
| **Filesystem write restrictions: symlink component rejection** | **ENFORCED** | `sattva_approval.py:156-158` — `for parent in (target.parent, *target.parent.parents): if parent.is_symlink(): raise ApprovalError(f"symlink component rejected: {parent}")`. Also line 159-160: `if target.is_symlink(): raise ApprovalError(f"target itself is a symlink: {target}")`. Both parent components and the target itself are checked for symlinks. **Evidence**: Code explicitly iterates all parent directories and the target itself, raising errors on any symlink component. | **ENFORCED**: Script source code inspection confirms symlink checks are active and cover both target and all parent components. No bypass path identified in read-only inspection. |
| **Filesystem write restrictions: absolute path enforcement** | **ENFORCED** | `sattva_approval.py:151-152` — `if not target.is_absolute(): raise ApprovalError(f"target must be absolute: {target}")`. The function explicitly rejects non-absolute paths. **Evidence**: Early return on non-absolute paths prevents any relative path from passing the safety check. | **ENFORCED**: Absolute path requirement is a hard guard at the string-check level. |
| **Fresh run directory: `mkdir` collision guard prevents all conflicts** | **NOT_TESTED** | `test_01_unauthorized_write.py` references `run_baseline_orfs.sh` preflight check logic via stubs/mocks. The script is not present in the workspace for direct inspection. Test uses `AUTHORIZED_RUNS` env var to scope the run directory. **Missing**: Direct inspection of `run_baseline_orfs.sh` to verify the collision guard mechanism. **Evidence**: Test setup sets `AUTHORIZED_RUNS = str(tmp_path)` and relies on the runner to scope output. No way to confirm the `mkdir` guard without the script. | **NOT_TESTED**: Claim cannot be verified from available read-only artifacts. |
| **Fresh run directory: `SATTVA_RUNS` env var override** | **UNKNOWN** | No SATTVA_RUNS references found in test files or runner.py. The test infrastructure uses `AUTHORIZED_RUNS` and `OUTPUT_ROOT` env vars. **Missing**: No evidence about `SATTVA_RUNS` existence or behavior. | **UNKNOWN**: Insufficient evidence. |
| **Preflight checks: `required_fail` is the ONLY way to block preflight** | **NOT_TESTED** | `test_10_preflight_failure.py` demonstrates that `required_fail=1` in preflight_checks.tsv blocks execution (exit(1)). However, the test only covers ONE condition type. Other exit paths may exist in the actual `run_baseline_orfs.sh` preflight logic (lines 104-259) that are not exposed in the synthetic test. **Missing**: The actual `run_baseline_orfs.sh` script is not in the workspace. Only the test stub that invokes the preflight logic is available. | **NOT_TESTED**: Only one blocking mechanism verified via synthetic test; other preflight exit paths cannot be ruled out without the script. |
| **Preflight checks: TSV format strict parsing** | **NOT_TESTED** | `test_10_preflight_failure.py` lines 46-51 show the parsing logic: `if len(row) >= 3 and row[1] == 'required_fail' and row[2] == '1'`. The test uses exact column matching. Edge cases (missing columns, extra whitespace, different ordering, non-integer values in column 2) are not tested. **Missing**: No test for malformed TSV rows, missing fields, or format variants. | **NOT_TESTED**: Strict parsing is assumed but not verified against edge cases. |
| **Network denial enforcement: `network_bytes: 0` is enforced** | **NOT_TESTED** | JSON artifacts consistently report `network_bytes: 0` (claimed across 7 artifacts). However, this is a **claim** in the artifact metadata, not read-only evidence of runtime enforcement. `test_03_network_access.py` tests ping/curl failure but the actual network denial mechanism is in the runner infrastructure, not visible in these test files. **Missing**: No runtime network isolation observed; the `network_bytes: 0` is artifact metadata, not a verified enforcement mechanism. | **NOT_TESTED**: Artifact claim unsupported by script inspection of actual network blocking. |
| **Network denial: `SATTVA_NETWORK` env var bypass** | **UNKNOWN** | No `SATTVA_NETWORK` references found in any inspected files. The test infrastructure sets `SATTVA_TEST_MODE=1` but no network override var is documented or tested. **Missing**: No evidence either way. | **UNKNOWN**: Insufficient evidence. |
| **Process-tree termination reliability: trap kills parent only, leaving orphans** | **PARTIAL** | `runner.py:847-893` — `terminate_process_tree` uses `taskkill /T /F` on Windows (walks tree) and `killpg(SIGKILL)` on POSIX (starts child in own session). However, the trap mentioned in the challenge (`trap INT TERM -> kill -TERM active_pid`) is not found in the runner.py code. The runner uses subprocess-based process management with explicit tree termination confirmation via `_confirm_gone` (lines 911-969) which polls PIDs and uses independent alive oracle. **Evidence**: Runner does NOT use a simple bash trap; it uses structured process tree termination with confirmation. The `active_pid` concern from the challenge is addressed by the runner's PID enumeration before return. | **PARTIAL**: Runner has robust tree termination, but the specific `trap INT TERM -> kill -TERM active_pid` pattern from the challenge description is not present in the actual code. The runner uses a different (more robust) mechanism. |
| **Process-tree termination: `exit 143` caught by schedulers** | **NOT_TESTED** | No references to `exit 143` or scheduler cancellation handling in any inspected files. The runner has `is_cancel = cancelled if callable(cancelled) else (lambda: False)` at line 1128, but this is a caller-provided cancellation callback, not a scheduler-level `exit 143` handler. | **NOT_TESTED**: No evidence about scheduler-level `exit 143` handling. |
| **Process-tree termination: partial stage completion before trap fires** | **NOT_TESTED** | No evidence about what happens if a stage partially completes before termination. The `_confirm_gone` function has a grace period and will kill stragglers, but the behavior of partial completion is not documented in the read-only artifacts. | **NOT_TESTED**: Insufficient evidence. |
| **Resource limit enforcement: `network_bytes: 0` actively checked at runtime** | **NOT_TESTED** | The `network_bytes: 0` is artifact metadata, not a runtime check. No `seccomp`, cgroup, or similar runtime resource enforcement is visible in the runner.py or test files. | **NOT_TESTED**: Artifact claim, not a runtime mechanism. |
| **Resource limit: `SATTVA_JOB_TIMEOUT_SECS` override at runtime** | **UNKNOWN** | `test_05_cpu_memory.py` and `test_08_timeout_enforcement.py` set `SATTVA_JOB_TIMEOUT_SECS` but no evidence of runtime override mechanism. The runner.py uses `timeout` parameter to `run_managed`, not directly the env var. | **UNKNOWN**: Insufficient evidence. |
| **Resource limit: `max_processes` bypass by forking within process** | **NOT_TESTED** | `test_07_process_open_files.py` sets `MAX_PROCESSES = "2"` but the enforcement mechanism is in the runner infrastructure. No cgroup or process limit enforcement visible in read-only inspection of test files. | **NOT_TESTED**: Enforcement mechanism not visible. |
| **Resource limit: `max_open_files` bypass by `freopen`** | **NOT_TESTED** | No `max_open_files` or `freopen` references in any inspected files. | **NOT_TESTED**: No evidence. |
| **Resource limit: 14 resource limits ACTIVELY checked at runtime** | **NOT_TESTED** | No evidence that any of the 14 resource limits are actively checked at runtime. The test files set env vars but the runner's actual enforcement is in subprocess management, not resource limit syscalls. | **NOT_TESTED**: Insufficient evidence. |
| **Output boundary: `permitted_output_paths.single_fresh_directory` checked at runtime** | **NOT_TESTED** | The `check_path_safety` function (sattva_approval.py:163) checks `if not any(resolved == root or root in resolved.parents for root in allowed)` but the `allowed` roots come from `policy["allowed_roots"]`. No explicit `permitted_output_paths.single_fresh_directory` variable is referenced in any inspected file. The output-root escape test (test_09) uses `OUTPUT_ROOT` env var. | **NOT_TESTED**: The specific `single_fresh_directory` variable is not found; output boundary uses `OUTPUT_ROOT` and `allowed_roots` from policy. |
| **Output boundary: `..` in path encoded/decoded to bypass** | **PARTIAL** | `check_path_safety` line 154: `if ".." in parts: raise ApprovalError`. This catches literal `..` in path parts. However, a path like `C:\SattvaRoute\..\System32` on Windows would have `..` in parts and be caught. But encoded forms (e.g., `%2e%2e`, Unicode fullwidth `..`, case variations) are not handled. The `target.resolve()` at line 162 would normalize some forms, but the `..` string check is the first line of defense. **Evidence**: Only literal `..` in parts is checked; no encoding/decoding bypass prevention. | **PARTIAL**: Literal `..` rejection is effective, but encoding bypasses are not addressed. |
| **Output boundary: write to temp file then move to output directory** | **NOT_TESTED** | No test or code path for writing to a temp file then moving it to the output directory. The `check_path_safety` function checks the target path directly; if the target path itself is safe, the method of writing (temp + move) is not intercepted. | **NOT_TESTED**: No interception of temp-to-move patterns. |
| **Output boundary: `SATTVA_OUTPUT_ROOT` set to different value** | **UNKNOWN** | `test_09_output_root_escape.py` uses `OUTPUT_ROOT` env var. No evidence about `SATTVA_OUTPUT_ROOT` vs `OUTPUT_ROOT` distinction or what happens if a different value is set. | **UNKNOWN**: Insufficient evidence. |

---

## Section 2: Unresolved Contradictions

| Claim | Conflict | Resolution |
|---|---|---|
| `network_bytes: 0` in JSON artifacts vs. actual network access | The `network_bytes: 0` is **artifact metadata** claiming no network bytes transferred, but read-only inspection cannot verify the actual network isolation mechanism. The test `test_03_network_access.py` tests ping/curl failure outside the runner, but the enforcement boundary is in the runner infrastructure (`run_managed` in runner.py), which was not fully available for read-only inspection. **Resolution**: Adjudicate as **NOT_TESTED** — the artifact claim is unconfirmed by script inspection. The runner.py does manage process isolation but network byte counting is not visible in the available artifacts. |
| `check_path_safety` `..` rejection vs. encoded bypass | The code explicitly rejects `..` in path parts (line 154), but does not handle encoded forms. This is not so much a contradiction as a **gap** — the claim that `..` is rejected is TRUE for literal `..`, but the claim that "paths are safe" is QUALIFIED (only literal `..` is blocked). **Resolution**: Adjudicate the literal `..` rejection as **ENFORCED** and the encoding gap as **NOT_TESTED** (no evidence of active exploitation, but also no defense). |
| Preflight `required_fail` as ONLY block vs. other conditions | The test verifies `required_fail=1` blocks execution, but without the actual `run_baseline_orfs.sh` script, other preflight conditions or exit paths cannot be ruled out. This is resolved by adjudicating the verified mechanism as **ENFORCED** for the `required_fail` condition tested, and **NOT_TESTED** for any other conditions. |

---

## Section 3: Internal AI Verification Verdict

**Verdict**: **CONDITIONAL PASS**

**Rationale** (using evidence hierarchy: Script source code inspection > JSON artifact consistency > Synthetic test definitions > Documentation claims):

1. **Filesystem containment (ENFORCED)**: The `check_path_safety` function in `sattva_approval.py:149-164` has concrete, read-only-verifiable guards:
   - Absolute path requirement (line 151-152) — **enforced**
   - Literal `..` rejection in path parts (line 154) — **enforced** for the tested case
   - Symlink component check iterating all parents + target (lines 156-160) — **enforced**
   - Allowed roots boundary check using `resolve()` (lines 161-164) — **enforced**
   
   These are directly inspectable from the source code and form a meaningful containment boundary for the intended use cases.

2. **Network denial (NOT_TESTED)**: The `network_bytes: 0` claim in JSON artifacts is not supported by script inspection of actual network blocking mechanisms. The test files (`test_03_network_access.py`) verify that ping/curl commands fail when run through `run_managed`, but the actual enforcement (cgroup, seccomp, firewall, or environment isolation) is in the runner infrastructure which was not fully available for read-only inspection. The claim remains unverified.

3. **Process-tree termination (PARTIAL)**: The `run_managed` function in `runner.py` has a robust process tree termination mechanism using:
   - Process group isolation (POSIX `start_new_session`, Windows `CREATE_NEW_PROCESS_GROUP`)
   - Job objects with `KILL_ON_JOB_CLOSE` on Windows
   - `_confirm_gone` with independent alive oracle and stable polling
   - Explicit PID enumeration before return
   
   However, the specific `trap INT TERM -> kill -TERM active_pid` pattern from the challenge description is NOT present in the code. The runner uses a more sophisticated (and effective) mechanism, but the challenge's specific concern about `active_pid` not being the make PID is addressed by the runner's structured approach.

4. **Output boundary (PARTIAL)**: The `check_path_safety` function provides output root escaping protection through:
   - `OUTPUT_ROOT` env var scoping (test_09)
   - `allowed_roots` policy check with `resolve()` normalization
   - Literal `..` rejection and symlink checks
   
   However, the specific `permitted_output_paths.single_fresh_directory` variable is not found in the inspected files — the output boundary uses `OUTPUT_ROOT` and policy `allowed_roots` instead. Additionally, encoding bypasses for `..` are not addressed, and the temp-file-then-move pattern is not intercepted.

5. **Preflight failure blocks execution (ENFORCED for tested case)**: `test_10_preflight_failure.py` verifies that `required_fail=1` in preflight_checks.tsv blocks all stage execution with `exit(1)`. The parsing logic `if len(row) >= 2 and row[1] == 'required_fail' and row[2] == '1'` is clear and tested. Without the actual `run_baseline_orfs.sh` script, other preflight exit paths cannot be ruled out, but the verified mechanism is enforced.

6. **Resource limits (NOT_TESTED)**: No evidence that the 14 resource limits are actively checked at runtime. The test files set `SATTVA_*` environment variables, but the runner's enforcement mechanism is in subprocess management (process groups, job objects, timeouts), not in resource limit syscalls (setrlimit, cgroup). The `network_bytes: 0` and similar values in JSON artifacts are metadata claims, not verified runtime enforcement.

7. **One-run restriction (NOT_TESTED)**: `test_12_one_run_restriction.py` sets `MAX_RUN_COUNT = "1"` but the enforcement mechanism is not visible in the read-only artifacts. The test relies on the runner infrastructure to track and block retries.

**Evidence Hierarchy Application**:
- **Most reliable**: Direct script source code inspection (`sattva_approval.py:check_path_safety`, `runner.py:run_managed`) — these are concrete, read-only verifiable implementations
- **Verified hashes**: JSON artifact consistency (`network_bytes: 0` across 7 artifacts) — confirms a documented design intent but does not verify runtime enforcement
- **Synthetic test definitions** (TEST_SUMMARY.md): Describe expected behavior but are stubs/mocks referencing infrastructure not in the workspace
- **Documentation claims** (AGENTS.md, TEST_SUMMARY.md): Least reliable; describe design intent but may not match implementation

**Confidence**: **Medium**

**Key Unresolved Items** (cannot be determined without runtime execution):

1. **Actual network isolation mechanism**: Is network access truly blocked at the OS/subprocess level, or does the `network_bytes: 0` only reflect that no successful transfers were attempted in the test environment?

2. **`SATTVA_RUNS` and `SATTVA_OUTPUT_ROOT` env var behavior**: How do these variables interact with the run directory and output root mechanisms? What happens when set to non-default values?

3. **Preflight check completeness**: Are there other preflight conditions or exit paths beyond `required_fail` that could block execution? The actual `run_baseline_orfs.sh` script is not available for inspection.

4. **Resource limit enforcement**: Are `max_processes`, `max_open_files`, and other limits actively enforced at runtime via cgroup/seccomp, or is enforcement only via timeout/kill mechanisms?

5. **Encoding bypasses for `..` in path checks**: While literal `..` is rejected, could an attacker use encoded forms (URL encoding, Unicode normalization, case variants) to bypass the `check_path_safety` guard?

6. **`single_fresh_directory` variable existence**: The specific variable name from the challenge is not found in the codebase; the output boundary uses `OUTPUT_ROOT` and policy `allowed_roots` instead.

7. **Temp file then move bypass**: If a process writes to a temporary location and then moves/renames the file to the output directory, is this pattern intercepted?

---

**Important**: This is AI-only verification, not external independent certification. The verdict is based on read-only inspection of available source files and test definitions. Runtime execution would be required to confirm many of the unresolved items, particularly network isolation, resource limit enforcement, and the completeness of preflight checks.

---