D-015 Experiment A V2 — Result Report
=====================================

This template must be filled in after the operator completes the experiment
and captures all evidence. Do not prefill any result values.

==========================================================================
EXECUTION STATUS
==========================================================================
[FILL IN] execution_status: One of
- NOT_EXECUTED
- COMPLETED
- FAILED
- INVALID_RUN
- UNKNOWN

[FILL IN] result_classification: One of
- DIAGNOSTIC_PASS
- DIAGNOSTIC_FAIL
- UNKNOWN
- INVALID_RUN

[FILL IN] run_id: Unique sandbox run identifier (ISO 8601 format recommended)
[FILL IN] start_time: ISO 8601 timestamp when OpenROAD execution started
[FILL IN] end_time: ISO 8601 timestamp when OpenROAD execution ended (after pin_access)

==========================================================================
APPROVAL METADATA
==========================================================================
[FILL IN] owner_approval_token: GATE2-D015-EXPA-v2-20261208-OWNER-001
[FILL IN] decision_id: D-015
[FILL IN] experiment_id: D015_EXPERIMENT_A_V2
[FILL IN] request_id: GATE2-D015-EXPA-v2-20261208-001
[FILL IN] approval_type: Fresh, single-use, non-reusable
[FILL IN] approval_timestamp: 2026-12-08T22:30:00+05:30
[FILL IN] authorization_expiry: 2026-12-31T23:59:59Z

==========================================================================
ARTIFACT HASHES
==========================================================================
[FILL IN] original_lef_sha256: F1C18877C27152BC81DCE3BFA76308F29C9FAA54047DE4AC5A3F7D160B4BBA31
[FILL IN] variant_lef_sha256: 222EFC715DC7095E603C15AAF3709CB616DC4BE658FCAAABCFD55C0CDBF9A9BE
[FILL IN] d014_patch_sha256: 34F8A15077E9842D327BDD17B0054113CCBED5308B15D8BE3BA95653DD5D0537

==========================================================================
n_APS RESULT FOR u_sram/clk
==========================================================================
[FILL IN] Exact integer value: [e.g., 5]

[FILL IN] Source file: n_aps_u_sram_clk.txt

[FILL IN] Extraction method: [e.g., "selected-string from pin_access log"]

DIAGNOSTIC INTERPRETATION:
- n_aps >= 3 AND DRT-0073 absent: DIAGNOSTIC PASS (H1 supported)
- n_aps == 0 AND DRT-0073 present: DIAGNOSTIC FAIL (H1 not supported)
- n_aps >= 1 AND n_aps < 3: UNKNOWN (partial access points)
- DRT-0073 absence alone is NOT success

==========================================================================
DRT-0073 RESULT
==========================================================================
[FILL IN] Status: [PRESENT / ABSENT]

[FILL IN] Source file: drt_0073_status.txt

[FILL IN] Log evidence: [reference to pin_access log lines]

DIAGNOSTIC INTERPRETATION:
- If n_aps >= 3 AND DRT-0073 absent → contributes to DIAGNOSTIC PASS
- If n_aps == 0 AND DRT-0073 present → contributes to DIAGNOSTIC FAIL
- If DRT-0073 absent but n_aps < 3: insufficient — classify UNKNOWN
- Explicit rule: DRT-0073 absence alone is NOT success

==========================================================================
DRT-0419 OBSERVATIONS
==========================================================================
[FILL IN] Occurrence count: [e.g., 0, 1, 2, ...]

[FILL IN] Source file: drt_0419_occurrences.txt

[FILL IN] Log evidence: [reference to pin_access log lines describing DRT-0419]

Impact on classification:
- New unexpected DRT errors → classify as UNKNOWN (per interpretation matrix)
- If DRT-0419 is expected or documented → note in observations
- If DRT-0419 is unanticipated → halt and do not report result; classify INVALID_RUN

==========================================================================
D-014 STATUS
==========================================================================
[FILL IN] D-014 status: RECONSTRUCTED_NOT_ORIGINAL_OWNER_APPROVED
  (original artifact with approved SHA-256 cd86b58724f6c401b40d2cb464118d86590fa86b60cbe953eb4de53514d08099
   was not found; located patch hash 34F8A15077E9842D327BDD17B0054113CCBED5308B15D8BE3BA95653DD5D0537
   content verified: marks zero_ as SPECIAL via OpenDB $net setSpecial before pin_access)

[FILL IN] D-014 applied only in sandbox execution mirror, before pin_access

[FILL IN] This approval does not retroactively validate the original D-014 artifact

[FILL IN] This approval does not authorize using the reconstructed patch in production
  or in any future experiment without separate approval

==========================================================================
RESULT CLASSIFICATION (FINAL)
==========================================================================
[FILL IN] One of:

DIAGNOSTIC PASS:
- n_aps >= 3 for u_sram/clk [value: _____]
- DRT-0073 absent [status: _____]
- Both conditions met → PASS

DIAGNOSTIC FAIL:
- n_aps == 0 for u_sram/clk [value: _____]
- DRT-0073 present [status: _____]
- Both conditions met → FAIL

UNKNOWN:
- n_aps >= 1 but < 3 [value: _____], OR
- n_aps not recorded, OR
- DRT-0073 status unclear, OR
- New unexpected DRT errors observed, OR
- Incomplete evidence, OR
- Hash mismatch detected

INVALID_RUN:
- Hash mismatch (original LEF, variant LEF, or D-014)
- Missing evidence
- Unexpected modification (original LEF changed, production artifact altered)
- Approval-boundary violation (reused approval, retry without fresh authorization)
- Any preflight check failed
- DRT-0073 absence alone without n_aps >= 3 is insufficient — does not classify as PASS

==========================================================================
WHETHER H1 IS EXPERIMENTALLY SUPPORTED
==========================================================================
[FILL IN] H1 hypothesis: "The OBS-restricted LEF variant successfully restores pin-access points."

- Supported: [ ] Yes (n_aps >= 3 AND DRT-0073 absent)
- Not supported: [ ] No (n_aps == 0 AND DRT-0073 present, or other fail conditions)
- Inconclusive: [ ] Yes (classify as UNKNOWN if evidence insufficient)
- Note: H1 is experimentally supported only under the DIAGNOSTIC PASS conditions.
  Under any other classification, H1 remains unconfirmed (but not necessarily refuted).

==========================================================================
WHAT REMAINS UNKNOWN
==========================================================================
[FILL IN] Explicitly list what is not confirmed by this experiment:

- [ ] Why n_aps value is what it is (if not >= 3)
- [ ] Why DRT-0073 is present/absent (if the correlation with n_aps is unclear)
- [ ] Whether DRT-0419 occurrences indicate a new problem or are expected
- [ ] If the result would generalize to other technology cells or macro configurations
- [ ] If a different D-014 artifact (with original hash) would change the result
- [ ] Any other ambiguities or incomplete evidence

==========================================================================
EXPLICIT STATEMENT — DIAGNOSTIC RESULT, NOT PRODUCTION FIX OR SIGNOFF
==========================================================================
[FILL IN] This statement must appear in the report:

"This experiment result is a diagnostic classification based on a single isolated
OpenROAD pin-access/DRT validation run under GATE2 authorization D-015 for
D015_EXPERIMENT_A_V2. This result:
- Does NOT constitute production readiness or a production fix
- Does NOT constitute DRC/LVS signoff or timing signoff
- Does NOT propagate results into the production design or baseline flow
- Does NOT authorize reusing the approval token GATE2-D015-EXPA-v2-20261208-OWNER-001
- Does NOT authorize applying the D-014 patch in any other experiment
- Does NOT refute or confirm H1 beyond the specific technology/macro/configuration
  tested under this single execution
- The result is specific to the sandbox environment, the variant LEF
  sram_x4x4x1_obs_restr.lef, the reconstructed D-014 patch (RECONSTRUCTED_NOT_ORIGINAL),
  and the single pin-access/DRT validation flow
- A fresh Gate 2 authorization is required for any subsequent experiment or retry"

==========================================================================
RECOMMENDED NEXT ACTION
==========================================================================
[FILL IN] Based on classification:

DIAGNOSTIC PASS:
- [ ] Document H1 as experimentally supported for this technology/macro/configuration
- [ ] Propose a new Gate 2 authorization for a production-relevant flow if needed
- [ ] Archive all evidence for minimum 90 days
- [ ] Do not reuse this approval token; obtain fresh authorization for any follow-up

DIAGNOSTIC FAIL:
- [ ] Investigate root cause of n_aps == 0 and DRT-0073 present
- [ ] Determine if a different LEF configuration or D-014 variant would change the result
- [ ] Obtain fresh Gate 2 authorization for a retry with modified flow if warranted
- [ ] Archive all evidence for minimum 90 days
- [ ] Do not reuse this approval token

UNKNOWN:
- [ ] Determine what additional evidence would resolve the ambiguity
- [ ] Consider a modified execution flow (different LEF variant, different patch,
  different validation scope) under fresh Gate 2 authorization
- [ ] Archive all evidence for minimum 90 days
- [ ] Do not reuse this approval token

INVALID_RUN:
- [ ] Investigate the root cause (hash mismatch, missing evidence, approval violation)
- [ ] Preserve all evidence; do not discard any artifacts
- [ ] Obtain fresh Gate 2 authorization for a new execution attempt
- [ ] Do not reuse this approval token under any circumstance

==========================================================================
OPERATOR CERTIFICATION
==========================================================================
[FILL IN] Operator signature and date:

Operator Name: ________________________________________________

Operator Approval Token: ______________________________________ ________________________

Execution Date: ________________________________________________

Evidence Preserved: [ ] Yes — all evidence retained for minimum 90 days
Approval Consumed: [ ] Yes — this authorization token must not be reused

— End of Result Report —