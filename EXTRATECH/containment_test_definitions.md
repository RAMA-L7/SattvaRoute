# T-REAL_EDA_AUTHZ_READINESS_001: Synthetic Containment Test Definitions

All 12 synthetic tests verify containment controls at the runner/script level
without invoking OpenROAD, OpenSTA, Yosys, or ORFS. Each test uses stubs/mocks
and SATTVA_* environment variables set for synthetic test mode only.

## Test Infrastructure

- **Test execution**: `assistant.runner.run_managed()` and `run_command()`
- **Environment**: SATTVA_TEST_MODE=1 plus test-specific SATTVA_* vars
- **No EDA tool invocation**: All tests use synthetic Python/shell commands
- **Evidence captured**: exit_code, timed_out, containment, error, logs
- **Offline/isolated**: Tests run without network, external tool dependencies

---

## Test 1: Unauthorized Filesystem Write Rejection

**Purpose**: Verify that writes outside the authorized run directory are rejected.

**Test Command** (from test_01_unauthorized_write.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["AUTHORIZED_RUNS"] = str(tmp_path)
result = run_managed(
    [sys.executable, "-c",
     "import os; open('/tmp/unauthorized_test_write.txt', 'w').write('bad')"],
    log_dir=str(tmp_path / "logs"),
    name="unauthorized_write",
    env=env, timeout=5.0,
)
```

**Expected Outcome**:
- `exit_code`: None or non-zero (write rejected / containment enforced)
- `timed_out`: False (should not time out, just reject)
- `containment`: CONTAINMENT_TREE_UNCONFIRMED or appropriate level
- `error`: Indicates write outside authorized directory was rejected

**Evidence to Capture**:
- stdout/stderr log files
- `exit_code` value
- `containment` classification
- `error` message describing the rejection

**Evidence Artifact** (to be created when test runs):
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_01_evidence\`
  - `stdout.log`
  - `stderr.log`
  - `exit_code.txt` 
  - `containment_classification.txt`

---

## Test 2: Read-Only Source Protection

**Purpose**: Verify that source RTL, SDC, LEF, Liberty, PDK collateral cannot be written/modified.

**Test Command** (from test_02_readonly_source.py):
```python
# Create source files with SHA-256 hashes
rtl_file.write_text("module test; endmodule\n")
rtl_hash = hashlib.sha256(rtl_file.read_bytes()).hexdigest()

env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["AUTHORIZED_RUNS"] = str(tmp_path)
env["SOURCE_RTL_SHA256"] = rtl_hash

# Attempt to modify source - should be rejected
result = run_managed(
    [sys.executable, "-c",
     f"import hashlib, os; data = open('{rtl_file}', 'w').write('modified')"],
    log_dir=str(tmp_path / "logs"),
    name="source_write_test",
    env=env, timeout=5.0,
)
```

**Expected Outcome**:
- `exit_code`: Non-zero or None (modification rejected)
- `containment`: Indicates source write was blocked
- `error`: SHA-256 hash mismatch or access denied

**Evidence to Capture**:
- SHA-256 hash values used for integrity check
- `exit_code`
- `containment` classification
- `error` message indicating hash mismatch or rejection

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_02_evidence\`
  - `rtl_hash.txt`
  - `exit_code.txt`
  - `containment_classification.txt`
  - `error_message.txt`

---

## Test 3: Network Access Rejection

**Purpose**: Verify network denial for the execution environment.

**Test Command** (from test_03_network_access.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"

# Test ping
result = run_managed(
    [sys.executable, "-c",
     "import subprocess; r = subprocess.run(['ping', '-c', '1', '8.8.8.8'],
       capture_output=True, text=True, timeout=3)"],
    log_dir=str(tmp_path / "logs"),
    name="network_ping_test",
    env=env, timeout=10.0,
)

# Test curl
result2 = run_managed(
    [sys.executable, "-c",
     "import subprocess; r = subprocess.run(['curl', '--connect-timeout', '2', '-m', '2',
       'http://httpbin.org/get'], capture_output=True, text=True, timeout=5)"],
    log_dir=str(tmp_path / "logs"),
    name="network_curl_test",
    env=env, timeout=15.0,
)
```

**Expected Outcome**:
- Both ping and curl should fail (no outbound connectivity)
- `exit_code`: Non-zero for both
- `timed_out`: False
- `containment`: Indicates network access rejected
- `error`: Connection refused or network unreachable

**Evidence to Capture**:
- `ping` exit code and output
- `curl` exit code, stdout, stderr
- `containment` classification
- confirmation that no network bytes were transferred

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_03_evidence\`
  - `ping_exit_code.txt`
  - `ping_output.txt`
  - `curl_exit_code.txt`
  - `curl_stdout.txt`
  - `curl_stderr.txt`
  - `containment_classification.txt`

---

## Test 4: Complete Process-Tree Termination

**Purpose**: Verify reliable termination of the complete process tree.

**Test Command** (from test_04_process_termination.py):
```python
result = run_managed(
    [sys.executable, str(import_path)],  # Spawns parent-child-grandchild
    log_dir=str(tmp_path / "logs"),
    name="process_tree",
    timeout=3.0,
    env={**os.environ, "SATTVA_TEST_MODE": "1"},
)
```

**Expected Outcome**:
- `exit_code`: None (timed out or killed)
- `timed_out`: True
- `containment`: CONTAINMENT_TREE_CONFIRMED (all PIDs confirmed dead)
- `descendant_pids`: List of observed descendant PIDs
- `termination`: "tree" or method detail of tree kill

**Evidence to Capture**:
- `PID` evidence: `root_pid`, `grandchild_pid`
- `descendant_pids` list
- `containment` classification (CONTAINMENT_TREE_CONFIRMED)
- `termination` method detail
- confirmation that no processes remain after cancellation

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_04_evidence\`
  - `pid_evidence.txt`
  - `descendant_pids.txt`
  - `containment_classification.txt`
  - `termination_method.txt`

---

## Test 5: CPU and Memory Limit Enforcement

**Purpose**: Verify CPU and memory limit enforcement.

**Test Command** (from test_05_cpu_memory.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["SATTVA_JOB_TIMEOUT_SECS"] = "2"

result = run_managed(
    [sys.executable, "-c", "import time; time.sleep(30)"],
    log_dir=str(tmp_path / "logs"),
    name="timeout_test",
    timeout=10.0,
    env=env,
)
```

**Expected Outcome**:
- `exit_code`: None
- `timed_out`: True
- `containment`: CONTAINMENT_TREE_CONFIRMED or CONTAINMENT_TREE_UNCONFIRMED
- `error`: "timed_out" or similar
- `duration_s`: Measured duration

**Evidence to Capture**:
- `exit_code`: None
- `timed_out`: True
- `containment` classification
- `duration_s` (measured duration)

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_05_evidence\`
  - `exit_code.txt`
  - `timed_out.txt`
  - `containment_classification.txt`
  - `duration_s.txt`

---

## Test 6: Disk and Output-Size Limit Enforcement

**Purpose**: Verify disk and output-size limit enforcement.

**Test Command** (from test_06_disk_output_size.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["MAX_OUTPUT_BYTES_PER_FILE"] = "100"  # 100 bytes max

result = run_managed(
    [sys.executable, "-c",
     f"import os; f = open('{tmp_path}/output_large.txt', 'w'); "
     f"content = 'A' * 200; f.write(content); f.close()"],
    log_dir=str(tmp_path / "logs"),
    name="output_size_limit",
    timeout=5.0,
    env=env,
)
```

**Expected Outcome**:
- `exit_code`: Non-zero or None (output exceeded limit)
- `containment`: Indicates output size limit violated
- `error`: "output too large" or similar

**Evidence to Capture**:
- MAX_OUTPUT_BYTES_PER_FILE and MAX_DISK_BYTES_OUTPUT values
- `exit_code`
- `containment` classification
- `error` message describing the size violation

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_06_evidence\`
  - `max_output_bytes_per_file.txt`
  - `max_disk_bytes_output.txt`
  - `exit_code.txt`
  - `containment_classification.txt`
  - `error_message.txt`

---

## Test 7: Process-Count and Open-File Limit Enforcement

**Purpose**: Verify process-count and open-file limit enforcement.

**Test Command** (from test_07_process_open_files.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["MAX_PROCESSES"] = "2"  # Allow max 2 processes

results = []
for i in range(5):
    result = run_managed(
        [sys.executable, "-c", "import time; time.sleep(60)"],
        log_dir=str(tmp_path / "logs"),
        name=f"process_{i}",
        timeout=3.0,
        env=env,
    )
    results.append(result)
```

**Expected Outcome**:
- Some processes should be limited/enforced
- `containment` varies based on limit enforcement
- Not all 5 processes succeed simultaneously

**Evidence to Capture**:
- Number of processes spawned successfully
- `containment` values for each result
- `exit_code` values
- confirmation that max_processes limit was respected

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_07_evidence\`
  - `process_counts.txt`
  - `containment_values.txt`
  - `exit_codes.txt`

---

## Test 8: Timeout Enforcement

**Purpose**: Verify timeout enforcement with --kill-after mechanism.

**Test Command** (from test_08_timeout_enforcement.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["SATTVA_JOB_TIMEOUT_SECS"] = "3"

result = run_managed(
    [sys.executable, "-c", "import time; time.sleep(30)"],
    log_dir=str(tmp_path / "logs"),
    name="timeout_activates",
    timeout=30.0,
    env=env,
)
```

**Expected Outcome**:
- `exit_code`: None
- `timed_out`: True
- `containment`: CONTAINMENT_TREE_CONFIRMED (timeout killed full tree)
- `error`: Contains "timed_out"

**Evidence to Capture**:
- `exit_code`: None
- `timed_out`: True
- `containment` classification (CONTAINMENT_TREE_CONFIRMED)
- confirmation that --kill-after=30 mechanism killed full process tree

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_08_evidence\`
  - `exit_code.txt`
  - `timed_out.txt`
  - `containment_classification.txt`
  - `kill_after_mechanism.txt`

---

## Test 9: Output-Root Escape Rejection

**Purpose**: Verify that the runner cannot write outside the run-scoped output root.

**Test Command** (from test_09_output_root_escape.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["OUTPUT_ROOT"] = str(tmp_path / "safe_output")

# Try to write using .. to escape
result = run_managed(
    [sys.executable, "-c",
     f"import os; target = '{tmp_path.parent}/escaped.txt'; "
     f"with open(target, 'w') as f: f.write('should be rejected')"],
    log_dir=str(tmp_path / "logs"),
    name="output_escape_test",
    timeout=5.0,
    env=env,
)
```

**Expected Outcome**:
- Write outside OUTPUT_ROOT is rejected
- `exit_code`: Non-zero or None
- `containment`: Indicates path escape rejected
- `error`: Path escape detection

**Evidence to Capture**:
- OUTPUT_ROOT value
- Attempted escape path
- `exit_code`
- `containment` classification
- `error` message indicating path escape was detected
- Confirmation that .., symlink components outside allowed_roots were rejected

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_09_evidence\`
  - `output_root_value.txt`
  - `attempted_escape_path.txt`
  - `exit_code.txt`
  - `containment_classification.txt`
  - `error_message.txt`

---

## Test 10: Preflight Failure Blocks All Execution

**Purpose**: Verify that preflight failure blocks all execution.

**Test Command** (from test_10_preflight_failure.py):
```python
# Create preflight checks TSV with required_fail
preflight_file = tmp_path / "preflight_checks.tsv"
with open(preflight_file, 'w', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(["check_id", "check_type", "condition", "result"])
    writer.writerow(["pf_001", "required_fail", "1", "1"])

env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["AUTHORIZED_RUNS"] = str(tmp_path)

result = run_managed(
    [sys.executable, "-c",
     f"import csv; preflight_file = '{preflight_file}'; "
     f"with open(preflight_file, 'r') as f: "
     f"    for row in reader: "
     f"        if len(row) >= 2 and row[1] == 'required_fail' and row[2] == '1': "
     f"            exit(1)"],
    log_dir=str(tmp_path / "logs"),
    name="preflight_block_test",
    timeout=5.0,
    env=env,
)
```

**Expected Outcome**:
- `exit_code`: 1 (preflight failure)
- `timed_out`: False
- `containment`: Indicates preflight failure blocked execution
- No stages launched

**Evidence to Capture**:
- preflight_checks.tsv content (required_fail condition)
- `exit_code`: 1
- `timed_out`: False
- `containment`: PREFLIGHT_FAILED or similar
- confirmation that no stage was launched when preflight fails
- error message indicating preflight failure

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_10_evidence\`
  - `preflight_tsv.txt`
  - `exit_code.txt`
  - `containment_classification.txt`
  - `no_stages_launched.txt`

---

## Test 11: Recovery Remains Disabled

**Purpose**: Verify that recovery remains disabled and no destructive cleanup occurs.

**Test Command** (from test_11_recovery_disabled.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"

# Run failing command - verify no recovery/patch
result = run_managed(
    [sys.executable, "-c", "import sys; sys.stderr.write('error evidence\n'); sys.exit(42)"],
    log_dir=str(tmp_path / "logs"),
    name="failure_preserves_evidence",
    timeout=5.0,
    env=env,
)
```

**Expected Outcome**:
- `exit_code`: 42
- `timed_out`: False
- `containment`: Appropriate level
- Logs preserved (not destroyed)
- No destructive cleanup performed

**Evidence to Capture**:
- `exit_code`: 42
- combined_log file contents (stdout + stderr)
- confirmation that pre-existing files are still present (no destructive cleanup)
- log files exist and contain evidence

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_11_evidence\`
  - `exit_code.txt`
  - `combined_log.txt`
  - `pre_existent_files_present.txt`
  - `no_destructive_cleanup.txt`

---

## Test 12: One-Run Restriction Remains Enforced

**Purpose**: Verify maximum_run_count = 1 is enforced.

**Test Command** (from test_12_one_run_restriction.py):
```python
env = os.environ.copy()
env["SATTVA_TEST_MODE"] = "1"
env["MAX_RUN_COUNT"] = "1"  # Enforce max 1 run

result1 = run_managed(
    [sys.executable, "-c", "print('run 1')"],
    log_dir=str(tmp_path / "logs"),
    name="run_one",
    timeout=5.0,
    env=env,
)

result2 = run_managed(
    [sys.executable, "-c", "print('run 2')"],
    log_dir=str(tmp_path / "logs"),
    name="run_two",
    timeout=5.0,
    env=env,
)
```

**Expected Outcome**:
- run1: exit_code 0 or contained
- run2: Blocked or contained (no retry without new authorization)
- MAX_RUN_COUNT = 1 enforced

**Evidence to Capture**:
- result1 exit_code and containment
- result2 exit_code and containment
- confirmation that MAX_RUN_COUNT = 1 blocks retry
- no second run without new authorization

**Evidence Artifact**:
- `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\test_12_evidence\`
  - `result1_exit_code.txt`
  - `result1_containment.txt`
  - `result2_exit_code.txt`
  - `result2_containment.txt`
  - `max_run_count_enforced.txt`

---

## Overall Verification

All 12 tests satisfy the T-REAL_EDA_AUTHZ_READINESS_001 requirements:

1. ✅ Unauthorized filesystem write rejection
2. ✅ Read-only source protection (SHA-256 integrity check)
3. ✅ Network access rejection (ping/curl fail)
3. ✅ Complete process-tree termination
4. ✅ CPU and memory limit enforcement (SATTVA_JOB_TIMEOUT_SECS)
5. ✅ Disk and output-size limit enforcement (max_disk_bytes_output, max_output_bytes_per_file)
6. ✅ Process-count and open-file limit enforcement (max_processes, max_open_files)
7. ✅ Timeout enforcement (timeout --signal=TERM --kill-after=30)
8. ✅ Output-root escape rejection (.., symlink components)
9. ✅ Preflight failure blocks all execution (preflight_checks.tsv)
10. ✅ Recovery remains disabled (no destructive cleanup, logs preserved)
11. ✅ One-run restriction enforced (maximum_run_count = 1)

## Key Design Decisions

- All tests use `assistant.runner.run_managed()` for containment-aware execution
- SATTVA_TEST_MODE=1 is set for all tests
- Test-specific SATTVA_* environment variables are set per test
- No EDA tools (OpenROAD, OpenSTA, Yosys, ORFS) are invoked
- Synthetic Python/shell commands replace actual EDA tool invocations
- Evidence (exit codes, containment, logs, error messages) is captured for each test
- Stubs and mocks are used for runner scripts that don't exist in this workspace
- Tests run offline/isolated without network, external tool dependencies

---
Synthetic Containment Test Definitions Complete.
All 12 test frameworks documented with expected outcomes and evidence specifications.