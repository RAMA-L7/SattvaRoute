D-015 Experiment A V2 — Post-Execution Review Template
====================================================

This checklist must be completed after OpenROAD execution (or determination
that execution did not occur) and before the Gate 2 authorization is finalized.

Complete every item. Leave result fields blank if the check cannot be verified.

==========================================================================
PRE-EXECUTION VERIFICATION (run before OpenROAD starts)
==========================================================================

☐ Original LEF hash unchanged
  - Command: powershell -NoProfile -Command "Get-FileHash -Algorithm SHA256 'D:\SattvaRoute_publish\benchmark\design\sattva_sram\macro\sram_x4x4x1.lef'"
  - Expected: F1C18877C27152BC81DCE3BFA76308F29C9FAA54047DE4AC5A3F7D160B4BBA31
  - If different: HALT; mark INVALID_RUN; do not proceed.

☐ Correct variant hash used
  - Command: powershell -NoProfile -Command "Get-FileHash -Algorithm SHA256 'D:\SattvaRoute_publish\diagnostics\D015\experiment_A\sram_x4x4x1_obs_restr.lef'"
  - Expected: 222EFC715DC7095E603C15AAF3709CB616DC4BE658FCAAABCFD55C0CDBF9A9BE
  - If different: HALT; mark INVALID_RUN; do not proceed.

☐ Reconstructed D-014 hash and status verified
  - D-014 patch SHA-256: 34F8A15077E9842D327BDD17B0054113CCBED5308B15D8BE3BA95653DD5D0537
  - D-014 status: RECONSTRUCTED_NOT_ORIGINAL_OWNER_APPROVED
  - Content verified: marks zero_ as SPECIAL via OpenDB $net setSpecial before pin_access
  - If D-014 missing or hash mismatches: HALT; mark INVALID_RUN; do not proceed.

☐ Sandbox isolation verified
  - Status: Sandbox directory is contained and does not overlap production run directories.
  - If isolation violated: HALT; mark INVALID_RUN; do not proceed.

☐ All required evidence present and hashed
  - Every artifact listed in evidence_capture_spec_v2.md exists in the evidence/ directory.
  - SHA-256 hashes recorded in evidence_manifest.json.
  - No artifacts are truncated, zero-byte, or corrupted.
  - If any artifact is missing or hash mismatches: HALT; mark INVALID_RUN; do not proceed.

☐ n_aps recorded
  - Exact value from pin_access log captured in n_aps_u_sram_clk.txt.
  - Value is a single integer.
  - If n_aps not recorded or is not an integer: HALT; mark UNKNOWN; document.

☐ DRT-0073 status recorded
  - drt_0073_status.txt contains "PRESENT" or "ABSENT".
  - Must be consistent with the n_aps value per classification_rules.json.
  - If status unclear or missing: HALT; mark UNKNOWN; document.

☐ Approval marked consumed or expired
  - operator_package_manifest.json approval_status reflects the outcome.
  - non_reusable_approval: true is maintained.
  - If approval was somehow reused or is in an invalid state: HALT; mark INVALID_RUN; do not proceed.

☐ Original LEF hash unchanged (post-execution re-verification)
  - Command: powershell -NoProfile -Command "Get-FileHash -Algorithm SHA256 'D:\SattvaRoute_publish\benchmark\design\sattva_sram\macro\sram_x4x4x1.lef'"
  - Expected: F1C18877C27152BC81DCE3BFA76308F29C9FAA54047DE4AC5A3F7D160B4BBA31
  - If different: HALT; mark INVALID_RUN; do not proceed.

☐ Correct variant hash used (post-execution re-verification)
  - Command: powershell -NoProfile -Command "Get-FileHash -Algorithm SHA256 'D:\SattvaRoute_publish\diagnostics\D015\experiment_A\sram_x4x4x1_obs_restr.lef'"
  - Expected: 222EFC715DC7095E603C15AAF3709CB616DC4BE658FCAAABCFD55C0CDBF9A9BE
  - If different: HALT; mark INVALID_RUN; do not proceed.

☐ Reconstructed D-014 hash and status verified (post-execution)
  - Verified per the original preflight check and classification_rules.json
  - If D-014 status changed or cannot be verified: HALT; mark INVALID_RUN; do not proceed.

☐ All required evidence present and hashed (post-execution re-verification)
  - All evidence files present in evidence/ and hashed per evidence_manifest.json.
  - If any artifact missing or hash mismatches: HALT; mark INVALID_RUN; do not proceed.

☐ Approval marked consumed or expired (post-execution re-verification)
  - operator_package_manifest.json approval_status reflects the outcome.
  - non_reusable_approval: true is maintained.
  - If approval was somehow reused or is in an invalid state: HALT; mark INVALID_RUN; do not proceed.

==========================================================================
FINAL CLASSIFICATION
==========================================================================

After all above checks pass, classify the experiment result:

☐ DIAGNOSTIC PASS
  - n_aps >= 3 for u_sram/clk
  - DRT-0073 ABSENT from log
  - All evidence present and hashes verified
  - D-014 verified; sandbox isolation confirmed
  - Approval marked consumed (non-reusable)
  - execution_status: COMPLETED (in operator_package_manifest.json)

☐ DIAGNOSTIC FAIL
  - n_aps == 0 for u_sram/clk
  - DRT-0073 PRESENT in log
  - All evidence present and hashes verified
  - D-014 verified; sandbox isolation confirmed
  - Approval marked consumed (non-reusable)
  - execution_status: FAILED (in operator_package_manifest.json)

☐ UNKNOWN
  - n_aps is >= 1 but < 3, or not verifiable
  - OR DRT-0073 status unclear
  - OR hash mismatches that cannot be resolved without modification
  - OR timeout occurred without completion
  - execution_status: INCONCLUSIVE (in operator_package_manifest.json)

☐ INVALID_RUN
  - Any pre-execution verification check fails (hash mismatch, isolation
    violation, missing artifact)
  - execution_status: ROLLED_BACK or NOT_EXECUTED (in operator_package_manifest.json)
  - No result classification (PASS/FAIL/UNKNOWN) is reported.
  - All evidence preserved; fresh Gate 2 authorization required for any
    subsequent experiment.

==========================================================================
SIGN-OFF
==========================================================================
Completed by: ____________________________________ Date: ______________
Senior OpenROAD Physical-Design Release Engineer / Evidence-Integrity Auditor

==========================================================================
APPROVAL STATUS RECORD
==========================================================================
Prior approval GATE2-D015-EXPA-20261208-001: CONSUMED_INVALID_RUN (already consumed)
Fresh authorization GATE2-D015-EXPA-v2-20261208-OWNER-001: 
  - Execution status: [COMPLETED / FAILED / INCONCLUSIVE / ROLLED_BACK / NOT_EXECUTED]
  - Result classification: [DIAGNOSTIC_PASS / DIAGNOSTIC_FAIL / UNKNOWN / INVALID_RUN]
  - Approval must be marked consumed or expired after this execution
  - This approval token must not be reused for any subsequent experiment or retry
  - Fresh authorization required for any new experiment attempt

==========================================================================
EVIDENCE PRESERVATION
==========================================================================
- All artifacts in D:\SattvaRoute_publish\diagnostics\D015\experiment_A_v2_execution\operator_package\ 
  retained for minimum 90 days from execution date
- Original repository artifacts (sram_x4x4x1.lef, mirror.patch, flow scripts) 
  unchanged and retained indefinitely
- SHA-256 hashes are permanent record; recalculation invalidates the hash record
- Archive directory created per resource_and_safety_limits_v2.md on experiment completion
- EVIDENCE_CHAIN_CORRECTION_001 retained permanently as audit record
- operator_package_manifest.json retained permanently
- D-014 patch content verified and documented in classification_rules.json
- Gate 2 request manifests retained permanently