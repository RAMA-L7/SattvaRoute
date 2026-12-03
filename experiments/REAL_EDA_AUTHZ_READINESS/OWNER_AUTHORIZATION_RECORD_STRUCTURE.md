# Owner Authorization Record Structure — T-REAL_EDA_AUTHZ_READINESS_001

**Source artifacts:**
- `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` — field definitions and constraints
- `OWNER_AUTHORIZATION_HANDOFF.md` — pilot scope and exact record template

**Important:** This record has `not_filled: true`, `not_executed: true`, and `current_authorization: false`. No execution authorization is granted or implied. The `no_generated_signatures: true` and `no_owner_attestation: true` flags are enforced.

---

## 1. Record Overview

| Field | Owner-Provided? | Agent-Generated? | Notes |
|---|---|---|---|
| `authorization_id` | ✅ Yes | ❌ No | Unique non-M1 ID; owner provides through governance channel |
| `authorization_version` | ✅ Yes | ❌ No | String (e.g., "v1") |
| `created_at_utc` | ✅ Yes | ❌ No | RFC3339 timestamp; owner provides |
| `expires_at_utc` | ✅ Yes | ❌ No | RFC3339 timestamp; invalid after expiration; owner provides |
| `revocation` | ✅ Yes (structure) | ❌ No | Structure with `revocable`, `revoked`, `revocation_epoch`, `stop_condition`; owner provides values |
| `authentic_owner_authorization` | ✅ Yes (all sub-fields) | ❌ No | **No generated signatures, credentials, or attestations** |
| — `owner_identity` | ✅ Yes | ❌ No | Authentic responsible owner/user; not fabricated |
| — `owner_role` | ✅ Yes | ❌ No | String |
| — `exact_scope_confirmation` | ✅ Yes | ❌ No | Confirms exact pilot scope from HANDOFF.md |
| — `authentication_evidence` | ✅ Yes | ❌ No | External secure authentic owner attestation/signature reference; **no generated signature** |
| — `signature_or_attestation` | ❌ **NO** | ❌ **NO** | **Explicitly not generated** per spec: "not generated; separate governance; `OWNER_REGISTRY`/`PENDING_OWNER_SIGNATURE` not execution auth; no M1" |
| — `timestamp_utc` | ✅ Yes | ❌ No | RFC3339; owner provides |
| — `non_m1_acknowledgement` | ✅ Yes (literal `true`) | ❌ No | Boolean; owner acknowledges no M1 |
| — `no_production_acknowledgement` | ✅ Yes (literal `true`) | ❌ No | Boolean; owner acknowledges no production |
| — `no_recovery_acknowledgement` | ✅ Yes (literal `true`) | ❌ No | Boolean; owner acknowledges no recovery |
| `independent_reviewer_confirmation` | ✅ Yes (structure) | ❌ No | Fresh independent read-only reviewer; not author/corrector |
| — `reviewer` | ✅ Yes | ❌ No | Fresh independent read-only reviewer |
| — `verdict` | ✅ Yes | ❌ No | "PASS required for separate execution readiness" |
| — `evidence` | ✅ Yes | ❌ No | Artifact paths + independently recomputed SHA-256 |
| — `reviewed_artifacts_sha256` | ✅ Yes | ❌ No | Object mapping artifact path→SHA-256 |
| — `confirmed_at_utc` | ✅ Yes | ❌ No | RFC3339 |
| `repository` | ✅ Yes (structure) | ❌ No | Root, no_M1_paths, no_production, no_approval_state |
| `branch` | ✅ Yes (structure) | ❌ No | Name, dirty_state, no_git_mutation |
| `commit_identity` | ✅ Yes (structure) | ❌ No | commit_sha256_or_git_sha1, working_tree_fingerprint_sha256 |
| `selected_pilot_design` | ✅ Yes (populated from HANDOFF) | ❌ No | Name "gcd", top "gcd", platform "nangate45", no_m1, no_external_macro, no_production, no_modifications |
| `exact_toolchain_identity` | ✅ Yes (populated from HANDOFF) | ❌ No | ORFS revision, openroad path/version/SHA, yosys, abc, nangate45, liberty, lef, gds, cdl, setRC, rcx_rules, sdc, pdn, pvt, hash_manifest_sha256 |
| `permitted_execution_stages` | ✅ Yes (populated from spec) | ❌ No | Nine-stage pilot list |
| `permitted_output_paths` | ✅ Yes (structure) | ❌ No | Single fresh directory; allowed sub-paths |
| `maximum_run_count` | ✅ Yes (structure) | ❌ No | Value 1; no_retry_without_new_authorization; no_resume_initial; no_recovery |
| `resource_limits` | ✅ Yes (structure) | ❌ No | All limits required positive finite; owner provides values |
| `timeout_and_stop_conditions` | ✅ Yes (populated from spec) | ❌ No | 15 stop conditions; no silent PASS |
| `evidence_retention_requirements` | ✅ Yes (populated from spec) | ❌ No | 6 retention requirements; preserve originals |
| `rollback_and_failure_handling` | ✅ Yes (populated from spec) | ❌ No | 5 handling requirements; no destructive cleanup |
| `explicitly_prohibited_actions` | ✅ Yes (populated from spec) | ❌ No | 14 prohibited actions; no EDA in preparation |
| `authentic_owner_authorization_requirements` | ✅ Yes (text) | ❌ No | "separate authentic owner/user; no generated signature; exact scope + toolchain + stages + paths + run count + resources + timeouts + evidence + rollback + prohibitions + expiry + revocation; no CONDITIONAL PASS inference; no real owner in this package" |
| `independent_reviewer_confirmation_requirements` | ✅ Yes (text) | ❌ No | "fresh independent read-only; no author self-verification; no creator trust; strict evidence; no source changes; no EDA; `PASS`,`FAIL`,`PARTIAL`,`UNVERIFIED`,`BLOCKED`,`STALE`; no numeric promotion; `numeric_timing_comparison=NOT_EVALUATED`" |
| `expiration` | ✅ Yes (structure) | ❌ No | `expires_at_utc` required; revalidate toolchain/source hashes at execution |
| `revocation_conditions` | ✅ Yes (populated from spec) | ❌ No | 7 conditions; owner revokes, hash changes, etc. |

---

## 2. Fields the **Owner** Must Provide Through Their Governance Channel

The owner must independently review and populate the following fields through their own governance process. These are **not** generated by the implementation agent.

| Category | Fields Owner Must Provide |
|---|---|
| **Authorization Identity** | `authorization_id` (unique non-M1), `authorization_version` |
| **Authorization Timing** | `created_at_utc` (RFC3339), `expires_at_utc` (RFC3339) |
| **Owner Authorization** | `authentic_owner_authorization.owner_identity`<br>`authentic_owner_authorization.owner_role`<br>`authentic_owner_authorization.exact_scope_confirmation`<br>`authentic_owner_authorization.authentication_evidence` (external secure reference; **no generated signature**)<br>`authentic_owner_authorization.timestamp_utc` (RFC3339)<br>`authentic_owner_authorization.non_m1_acknowledgement` (true)<br>`authentic_owner_authorization.no_production_acknowledgement` (true)<br>`authentic_owner_authorization.no_recovery_acknowledgement` (true) |
| **Resource Limits** | `resource_limits.max_wall_time_seconds_per_run`<br>`resource_limits.max_stage_timeout_seconds`<br>`resource_limits.max_total_cpu_seconds`<br>`resource_limits.max_cpu_cores`<br>`resource_limits.max_memory_bytes_per_process`<br>`resource_limits.max_memory_bytes_total`<br>`resource_limits.max_disk_bytes_output`<br>`resource_limits.max_output_bytes_per_file`<br>`resource_limits.max_output_files`<br>`resource_limits.max_processes`<br>`resource_limits.max_open_files`<br>`resource_limits.max_stdout_stderr_bytes`<br>`resource_limits.OMP_NUM_THREADS` (fixed)<br>`resource_limits.threads` (fixed) |
| **Expiration & Revocation** | `expiration.expires_at_utc` (RFC3339)<br>`revocation_conditions` (7 conditions from spec) |
| **Independent Reviewer** | `independent_reviewer_confirmation.reviewer` (fresh independent read-only)<br>`independent_reviewer_confirmation.evidence` (artifact paths + SHA-256)<br>`independent_reviewer_confirmation.confirmed_at_utc` (RFC3339) |

**Owner must NOT have these generated:**
- `authentic_owner_authorization.signature_or_attestation` — **explicitly forbidden** to generate
- Any fabricated signatures, credentials, or attestations
- Any approval records or state/approval* modifications

---

## 3. Fields the **Agent (Implementation Subagent) Should NOT Fill In**

Per the specification's explicit "not_generated" and "no_fabricated" requirements, the following fields must remain empty/unset and must not be populated by the agent:

| Forbidden Field | Reason |
|---|---|
| `authentic_owner_authorization.signature_or_attestation` | Specification explicitly states: `"not generated; no state/approval* modification; separate governance; OWNER_REGISTRY/PENDING_OWNER_SIGNATURE not execution auth; no M1"` |
| Any generated signatures, credentials, or attestations on the owner's behalf | `"DO NOT GENERATE SIGNATURES, CREDENTIALS, ATTESTATIONS OR APPROVAL RECORDS ON THE OWNER'S BEHALF"` (both documents) |
| `not_filled`, `not_executed`, `current_authorization` | These are system flags; `no_generated_signatures: true`, `no_owner_attestation: true` enforced |
| Any `state/approval*` fields | Specification prohibits: `"no_approval_state": ["state/approval*", "state/approval_policy.json", "state/approval_ledger.jsonl"]` |
| M1-related fields | `"no_m1: true"` throughout; `"no Evaluation M1"; no `experiments/EVAL-M1`, `T-EVAL-M1`, `EVAL-M1-*`" |
| Any promotion from `CONDITIONAL PASS` to `PASS` | `"no CONDITIONAL PASS→PASS"; PARTIAL or CONDITIONAL PASS does not promote to PASS without owner authorization + fresh reviewer PASS` |
| `numeric_timing_comparison=PASS` | Currently `NOT_EVALUATED`; no promotion allowed |
| `revoked` (set to `true`) | Should be `false` initially; revocation is owner-action |

**The agent must not:** fabricate any identity verification, attestation, or approval record. The `no_generated_signatures: true` and `no_owner_attestation: true` flags are hard constraints.

---

## 4. Complete Authorization Record Structure (Owner-Provided Fields Highlighted)

Below is the full authorization record structure. Fields in **BLUE** are populated by the specification/handoff context. Fields in **RED** are required from the owner through their governance channel. Fields in **GRAY** are forbidden for the agent to generate.

```json
{
  "$schema": "real-eda-execution-authorization-record/v1-specification",
  "milestone": "T-REAL_EDA_AUTHZ_READINESS_001",
  "not_filled": true,
  "not_executed": true,
  "current_authorization": false,
  "owner_authorization_status": "OWNER_AUTHORIZATION_PENDING_FRESH",
  "execution_status": "EXECUTION_NOT_AUTHORIZED",
  "technical_readiness": "CONDITIONAL PASS; not execution authorization; not PASS",
  "numeric_timing_comparison": "NOT_EVALUATED",
  "no_generated_signatures": true,
  "no_owner_attestation": true,
  "no_evaluation_m1": true,
  "no_production_changes": true,
  "no_real_recovery": true,

  "revocation": {
    "revocable": true,
    "revoked": false,
    "revocation_epoch": "<owner-provided-integer>",
    "stop_condition": "any revocation immediate stop; no retry"
  },

  "authentic_owner_authorization": {
    "owner_identity": "<authentic responsible owner/user; owner-provided; not fabricated>",
    "owner_role": "<owner-provided string>",
    "exact_scope_confirmation": "<owner-provided string; confirms exact pilot scope from HANDOFF.md>",
    "authentication_evidence": "<external secure authentic owner attestation/signature reference; owner-provided; no generated signature>",
    "signature_or_attestation": "<-- NOT GENERATED by agent; owner provides through separate governance channel; OWNER_REGISTRY/PENDING_OWNER_SIGNATURE not execution auth; no M1>",
    "timestamp_utc": "<owner-provided RFC3339>",
    "non_m1_acknowledgement": true,
    "no_production_acknowledgement": true,
    "no_recovery_acknowledgement": true
  },

  "independent_reviewer_confirmation": {
    "reviewer": "<fresh independent read-only reviewer; not author/corrector>",
    "verdict": "PASS required for separate execution readiness; CONDITIONAL PASS not execution; no UNKNOWN→PASS; no NOT_EVALUATED→PASS",
    "evidence": "artifact paths + independently recomputed SHA-256; no source mutation; no EDA during review",
    "reviewed_artifacts_sha256": "object mapping artifact path→SHA-256; raw + spec + checklist + plan + risk + toolchain + containment",
    "confirmed_at_utc": "<RFC3339>",
    "no_owner_substitution": true
  },

  "repository": {
    "root": "D:\\SattvaRoute_publish",
    "no_m1_paths": ["experiments/EVAL-M1", "T-EVAL-M1", "EVAL-M1-*", "EVALUATION_M1_SEALED.md"],
    "no_production": true,
    "no_approval_state": ["state/approval*", "state/approval_policy.json", "state/approval_ledger.jsonl"]
  },

  "branch": {
    "name": "actual branch; no inference",
    "dirty_state": "must be recorded; no cleanup",
    "no_git_mutation": true
  },

  "commit_identity": {
    "commit_sha256_or_git_sha1": "actual repository HEAD; exact commit; no inference",
    "working_tree_fingerprint_sha256": "SHA-256 of tracked+untracked relevant inputs and generated manifest; preserve preexisting dirty work",
    "dirty_untracked_preserved": true
  },

  "selected_pilot_design": {
    "name": "gcd",
    "top": "gcd",
    "platform": "nangate45",
    "not_m1": true,
    "no_external_macro": true,
    "no_production": true,
    "no_modifications": true
  },

  "exact_toolchain_identity": {
    "orfs_revision": "25b6429c1644a8682852646bebf19ff164402c76",
    "orfs_dirty_state": "recorded read-only; no cleanup",
    "openroad_path": "D:/tools/openroad/bin/openroad",
    "openroad_version": "bazel-nostamp",
    "openroad_sha256": "C1B90E0AF69BC9779CDE8FD1579A92A10738DDEBB9EA16E459F280556C349EE9",
    "opensta_mode": "embedded OpenROAD STA (ORFS)",
    "standalone_opensta_version": "3.1.0",
    "standalone_opensta_exe_sha256": "EA4DD5F16ADC60F12703D3BB06DC76DF8E8AD933F4471C35AB1783EBC8D75E43",
    "openroad_embedded_opensta_revision": "F8E13CBF12D02A07A2D1EC4A64F3E6985B747EAB",
    "opensta_revision": "UNKNOWN",
    "yosys_version": "actual; recorded 0.33 separate from OSS CAD Suite 20260928; no PASS",
    "nangate45": "D:/tools/OpenROAD-flow-scripts/flow/platforms/nangate45",
    "pdk_version": "actual; no foundry claim",
    "liberty": "NangateOpenCellLibrary_typical.lib",
    "lef": "NangateOpenCellLibrary.tech.lef",
    "gds": "actual",
    "cdl": "actual; no LVS claim",
    "setRC": "actual",
    "rcx_rules": "actual",
    "sdc": "actual",
    "pdn": "gcd grid",
    "pvt": "typical recorded; no multi-corner",
    "hash_manifest_sha256": "actual SHA-256",
    "no_invented_versions": true
  },

  "permitted_execution_stages": [
    "check-yosys",
    "check-openroad",
    "synth",
    "floorplan",
    "place",
    "cts",
    "route",
    "finish",
    "read-only scripts/audit_timing.tcl",
    "timing_audit",
    "timing_qualification",
    "verify_run",
    "diagnosis_agent",
    "independent verification",
    "no KLayout DRC/LVS; no recovery"
  ],

  "stage_semantics": "nine-stage pilot; eight ORFS stages + evidence/independent review; read-only timing audit not an additional ORFS stage; recovery disabled",

  "permitted_input_paths": [
    "read-only exact gcd, nangate45, ORFS, PDK, Liberty/LEF/GDS/CDL/RC/SPEF, no symlink/junction escape",
    "all actual files hash-bound"
  ],

  "permitted_output_paths": {
    "single_fresh_directory": "D:/SattvaRoute_publish/experiments/REAL_EDA_AUTHZ_READINESS/AUTHORIZED_RUNS/<unique-run-id>",
    "allowed": ["work", "evidence", "reports", "logs", "objects", "scratch", "tmp", "artifacts"],
    "only_output_root": true,
    "no_production": true,
    "no_M1": true,
    "no_approval_state": true
  },

  "maximum_run_count": {"value": 1, "no_retry_without_new_authorization": true, "no_resume_initial": true, "no_recovery": true},

  "resource_limits": {
    "max_wall_time_seconds_per_run": "<required positive finite; to be frozen by owner>",
    "max_stage_timeout_seconds": "<required positive finite; SATTVA_JOB_TIMEOUT_SECS, timeout --kill-after>",
    "max_total_cpu_seconds": "<required>",
    "max_cpu_cores": "<required>",
    "max_memory_bytes_per_process": "<required>",
    "max_memory_bytes_total": "<required>",
    "max_disk_bytes_output": "<required>",
    "max_output_bytes_per_file": "<required>",
    "max_output_files": "<required>",
    "max_processes": "<required>",
    "max_open_files": "<required>",
    "max_stdout_stderr_bytes": "<required>",
    "network_bytes": 0,
    "OMP_NUM_THREADS": "fixed",
    "threads": "fixed"
  },

  "timeout_and_stop_conditions": [
    "preflight any failure stop no stage",
    "any stage rc nonzero stop",
    "timeout stop + kill process tree; no silent PASS",
    "resource/timeout/sandbox unavailable stop",
    "symlink/junction/path escape stop",
    "source/PDK/tool hash mismatch stop",
    "unexpected M1/production/approval/recovery output stop",
    "missing/malformed/stale raw evidence stop",
    "operator stop; no retry without new authorization",
    "no numeric_timing_comparison=PASS",
    "no timing_update->timing_qualification=PASS",
    "no timing_qualification->numeric_timing_comparison=PASS",
    "no overall->PASS production",
    "no CONDITIONAL PASS->PASS"
  ],

  "evidence_retention_requirements": [
    "preserve originals; no raw replacement; no provenance rewriting",
    "fresh raw stdout/stderr + stage logs + stages.tsv + jobs.jsonl + run.json + preflight/postflight + cancellation + rc + timeouts",
    "raw reports + artifacts + artifact_sha256.txt + manifest + tool/input/config/PDN/SDC/Liberty/LEF/GDS/CDL/RC/SPEF hashes",
    "raw timing output + raw_output_sha256 + timing_audit/v2 + timing_qualification/v1 + opensta_revision=UNKNOWN if unknown",
    "no deletion; read-only independent recompute; cross-run isolation; no fabricated results; numeric_timing_comparison=NOT_EVALUATED",
    "no production PASS, no timing_qualification=PASS without full separate binding; timing_update=PASS not timing_qualification=PASS; no numeric_timing_comparison=PASS"
  ],

  "rollback_and_failure_handling": [
    "no destructive cleanup; no rm/git reset/checkout/clean/stash",
    "preserve partial outputs + raw + source snapshot; no source/production/PDK/tool/M1 modifications",
    "no recovery/apply/approval in initial pilot; failure FAIL/UNKNOWN/NOT_EVALUATED not PASS",
    "stop + kill process tree + preserve; operator resolution; no implicit retry",
    "no UNKNOWN->PASS; no NOT_EVALUATED->PASS; no numeric promotions"
  ],

  "explicitly_prohibited_actions": [
    "no EDA in preparation; any EDA requires separate explicit owner authorization",
    "no real recovery; no apply/approval/approval_apply/approved_change_reached=PASS/verify_recovery=PASS",
    "no production RTL/netlist/SDC/LEF/Liberty/PVT/flow/benchmark/config changes; no global tool/PDK installation/modification; no network",
    "no Evaluation M1; no m1_executed; no ground truth/scoring/sealing/freeze/owner/signature/attestation/activation; no CONDITIONAL_GO->PASS; no PENDING_OWNER_SIGNATURE execution",
    "no fabricated owner signature/attestation; no fake authorization; no PASS/CONDITIONAL PASS promotion; no UNKNOWN->PASS; no NOT_EVALUATED->PASS; no numeric_timing_comparison=PASS; no timing_update->timing_qualification=PASS; no timing_qualification->numeric; no overall->PASS production; no CONDITIONAL PASS->PASS",
    "no UNKNOWN_LIB_CELL, no PIN_ACCESS, no DRT-0073, no DRT-0305, no MISSING_* PASS",
    "no destructive cleanup; no git mutation; no commit/push/PR/merge/tag/publication"
  ],

  "authentic_owner_authorization_requirements": "separate authentic owner/user; no generated signature; exact scope + toolchain + stages + paths + run count + resources + timeouts + evidence + rollback + prohibitions + expiry + revocation; no CONDITIONAL PASS inference; no real owner in this package",

  "independent_reviewer_confirmation_requirements": "fresh independent read-only; no author self-verification; no creator trust; strict evidence; no source changes; no EDA; PASS,FAIL,PARTIAL,UNVERIFIED,BLOCKED,STALE; no numeric promotion; numeric_timing_comparison=NOT_EVALUATED",

  "expiration": {
    "expires_at_utc": "required",
    "no_use_after_expiration": true,
    "revalidate_toolchain_hashes_at_execution": true,
    "revalidate_source_snapshot_at_execution": true
  },

  "revocation_conditions": [
    "owner revokes",
    "scope/toolchain/source/input hash changes",
    "output/M1/production/approval/unknown violation",
    "resource/timeout/sandbox unavailable",
    "independent review no longer PASS",
    "authorization_id already consumed",
    "expiration"
  ]
}
```

---

## 5. Summary: Owner Action Required

**The authentic owner must:**

1. **Review** the pilot scope in `OWNER_AUTHORIZATION_HANDOFF.md` (selected design `gcd`, platform `nangate45`, nine-stage bounded pilot, resource limits, stop conditions, prohibited actions)

2. **Provide** the following through their governance channel (no agent generation):
   - `authorization_id` — unique non-M1 identifier
   - `authorization_version` — string (e.g., "v1")
   - `created_at_utc` — RFC3339 timestamp
   - `expires_at_utc` — RFC3339 timestamp
   - `authentic_owner_authorization.owner_identity` — authentic responsible owner/user
   - `authentic_owner_authorization.owner_role` — string role
   - `authentic_owner_authorization.exact_scope_confirmation` — confirms exact pilot scope
   - `authentic_owner_authorization.authentication_evidence` — external secure attestation reference (no generated signature)
   - `authentic_owner_authorization.timestamp_utc` — RFC3339 timestamp
   - `authentic_owner_authorization.non_m1_acknowledgement` — `true`
   - `authentic_owner_authorization.no_production_acknowledgement` — `true`
   - `authentic_owner_authorization.no_recovery_acknowledgement` — `true`
   - `resource_limits` — all required positive finite values
   - `expiration.expires_at_utc` — RFC3339
   - `revocation.revocation_epoch` — integer
   - `independent_reviewer_confirmation.evidence` — artifact paths + SHA-256
   - `independent_reviewer_confirmation.confirmed_at_utc` — RFC3339

3. **Obtain** fresh independent reviewer PASS on the final authorization package

4. **NOT** have any signatures, credentials, or attestations generated by the implementation agent

**The implementation agent (this subagent) must NOT generate or fabricate:**
- Any `signature_or_attestation` value
- Any approval records or state/approval* modifications
- Any M1-related authorizations
- Any promotions from `CONDITIONAL PASS` to `PASS`
- Any numeric timing comparison results to `PASS`

Both source documents explicitly state: **"DO NOT GENERATE SIGNATURES, CREDENTIALS, ATTESTATIONS OR APPROVAL RECORDS ON THE OWNER'S BEHALF."** This is a hard constraint enforced by `no_generated_signatures: true` and `no_owner_attestation: true` in the specification.