D-015 Experiment A V2 — Operator Instructions
=============================================

PURPOSE
-------
Step-by-step execution guide for the authorized operator to perform exactly
one isolated OpenROAD pin-access/DRT validation experiment for D-015 Experiment
A v2 under GATE2 authorization.

This package is designed to be executed by a separate authorized operator or
execution-capable agent with a single entry-point command. The audit agent
does not execute OpenROAD.

==========================================================================
REQUIRED ENVIRONMENT
==========================================================================

1. Windows PowerShell (tested on PowerShell 5.1+)
2. OpenROAD binary installed and available in PATH or specified explicitly
3. Nangate Open Cell Library library file: /path/to/lib/NangateOpenCellLibrary_typical.lib
4. Variant LEF file (must NOT be the original):
   D:\SattvaRoute_publish\diagnostics\D015\experiment_A\sram_x4x4x1_obs_restr.lef
   SHA-256: 222EFC715DC7095E603C15AAF3709CB616DC4BE658FCAAABCFD55C0CDBF9A9BE
5. Reconstructed D-014 patch (content verified: marks zero_ as SPECIAL
   via OpenDB $net setSpecial before pin_access):
   Full path as specified by operator (SHA-256: 34F8A15077E9842D327BDD17B0054113CCBED5308B15D8BE3BA95653DD5D0537)
6. Resource limits available:
   - CPU threads: 4
   - Memory target: 4 GB (enforced by sandbox cgroup where available)
   - Disk: 100 MB maximum for sandbox output artifacts
   - Timeout: 30 minutes absolute wall-clock time

==========================================================================
REQUIRED OpenROAD BINARY PATH
==========================================================================

The OpenROAD binary must be available. Example paths:
- C:\OpenROAD\bin\openroad.exe
- /usr/local/bin/openroad (Linux)
- Any path specified via $env:PATH or explicit -Command invocation

Verify OpenROAD is accessible:
  openroad --version

If OpenROAD is not in PATH, specify the full path in the openroad command.

==========================================================================
REQUIRED ORFS/PDK/LIBRARY PATHS
==========================================================================

1. Liberty cell library:
   /path/to/lib/NangateOpenCellLibrary_typical.lib
   (must be accessible via read_liberty command in OpenROAD)

2. Technology library paths as required by the OpenROAD flow

3. The variant LEF must be at:
   D:\SattvaRoute_publish\diagnostics\D015\experiment_A\sram_x4x4x1_obs_restr.lef
   NEVER at:
   D:\SattvaRoute_publish\benchmark\design\sattva_sram\macro\sram_x4x4x1.lef

==========================================================================
EXACT ONE-COMMAND INVOCATION
==========================================================================

The entire experiment is launched via a single PowerShell script entry point:

  powershell -NoProfile -ExecutionPolicy Bypass -File "D:\SattvaRoute_publish\diagnostics\D015\experiment_A_v2_execution\operator_package\run_experiment.ps1"

This single script performs:
1. All 9 mandatory preflight checks (approval validity, LEF hashes, D-014 hash,
   v2 package integrity, sandbox isolation, resource limits, stop-after-pin-access rule,
   no production artifact overlap)
2. If ANY check FAILS: STOP immediately — do not run OpenROAD
3. If ALL checks PASS: create sandbox, copy inputs, execute OpenROAD, capture evidence

Expected successful preflight output:
- All 9 checks PASS
- "All 9 preflight checks PASSED"
- Hash values matching approved expectations
- "Proceeding with sandbox creation and OpenROAD execution..."

Expected artifact locations after execution:
- logs/execution_transcript.txt — full command transcript with timestamps
- logs/exit_code.txt — OpenROAD process exit code
- logs/start_timestamp.txt — ISO 8601 timestamp before execution
- logs/end_timestamp.txt — ISO 8601 timestamp after pin_access
- logs/openroad_version.txt — OpenROAD version string
- logs/openroad_binary_hash.txt — SHA-256 of openroad binary
- logs/output_artifacts_hashes.txt — SHA-256 of all sandbox output files
- logs\n_aps_u_sram_clk.txt — n_aps value for u_sram/clk
- logs\drt_0073_status.txt — "PRESENT" or "ABSENT"
- logs\drt_0419_occurrences.txt — DRT-0419 count
- evidence/evidence_manifest.json — comprehensive hash inventory
- manifests/operator_package_manifest.json — all file SHA-256 hashes
- reports/RESULT_REPORT.md — result classification (filled post-execution)
- sandbox/ — working directory with OpenROAD internal state

WHAT TO RETURN FOR INDEPENDENT AUDIT
------------------------------------

After execution, the operator must provide the following evidence for audit:

1. Complete preflight output (all 9 checks)
2. Exact OpenROAD command(s) executed
3. Full stdout/stderr or relevant transcript tail
4. Exit code
5. Pin-access log excerpt containing n_aps for u_sram/clk
6. Every DRT-0073 and DRT-0419 message
7. Post-execution hashes for original LEF, variant LEF, and D-014 patch
8. Completed evidence_manifest.json and RESULT_REPORT.md

The audit agent will independently verify hashes, inspect evidence completeness,
and apply the approved classification matrix (Prompt 15).

==========================================================================
EXPLICIT STATEMENT — AUDIT AGENT DOES NOT EXECUTE OpenROAD
==========================================================================

IMPORTANT: The audit agent that created this package does not execute OpenROAD
and does not claim any experimental result. The agent's role is limited to:
- Preparation of the operator package and execution framework
- Verification of hash integrity and governance constraints
- Classification of results based on evidence provided by the operator
- Documentation and audit trail maintenance

All experimental execution, evidence capture, and result classification
are performed solely by the authorized operator in their own environment.
The audit agent remains separate and independent throughout the entire process.

This authorization (GATE2-D015-EXPA-v2-20261208-OWNER-001) is FRESH,
SINGLE-USE, and NON-REUSABLE. After this execution attempt, the approval
must be marked consumed or expired and must NOT be reused. A fresh Gate 2
authorization is required for any subsequent experiment.

==========================================================================
QUICK START CHECKLIST
==========================================================================

[ ] Verify OpenROAD is installed and accessible
[ ] Verify variant LEF at D:\SattvaRoute_publish\diagnostics\D015\experiment_A\sram_x4x4x1_obs_restr.lef
[ ] Verify reconstructured D-014 patch is accessible with correct SHA-256
[ ] Ensure 4 CPU threads, 4 GB memory, 100 MB disk, 30-min timeout available
[ ] Run: powershell -NoProfile -ExecutionPolicy Bypass -File "D:\SattvaRoute_publish\diagnostics\D015\experiment_A_v2_execution\operator_package\run_experiment.ps1"
[ ] If all preflight checks pass, OpenROAD will execute pin-access validation
[ ] If any check fails, OpenROAD is NOT started; review failure and reauthorize
[ ] After execution, provide the 8 evidence items to the audit agent
[ ] Classification will be applied independently (DIAGNOSTIC_PASS / DIAGNOSTIC_FAIL / UNKNOWN / INVALID_RUN)

— End of Operator Instructions —