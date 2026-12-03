# T-REAL_EDA_AUTHZ_READINESS_001 — Owner Authorization Handoff

**DO NOT GENERATE SIGNATURES, CREDENTIALS, ATTESTATIONS OR APPROVAL RECORDS ON THE OWNER'S BEHALF.**

This document presents the exact pilot scope and authorization record for the authentic owner's voluntary action. No execution authorization is granted or implied by this handoff.

## 1. Pilot Scope

| Field | Value |
|---|---|
| **Selected design** | `gcd`, `top=gcd`, platform `nangate45` |
| **RTL source** | `D:/tools/OpenROAD-flow-scripts/flow/designs/src/gcd/gcd.v` (Verilog-2001; ~250 cells per upstream README; not independently synthesized; no runtime measurement) |
| **SDC** | `D:/tools/OpenROAD-flow-scripts/flow/designs/nangate45/gcd/constraint.sdc` (clk_name: core_clock; clk_port: clk; period_ns: 0.25; virtual_clock: vclk_core_clock) |
| **ORFS revision** | `25b6429c1644a8682852646bebf19ff164402c76` (`git describe: 25b6429-dirty`; read-only; no cleanup) |
| **OpenSTA** | Standalone `D:/tools/opensta/bin/sta`; source `D:/tools/opensta`; `STA_VERSION 3.1.0`; `STA_GIT_SHA1 7a034b56de14b485ddf8fd97b420a6f37a91c00d`; `opensta_revision=UNKNOWN` for recorded ORFS outputs |
| **OpenROAD** | `D:/tools/openroad/bin/openroad`; `SHA256 C1B90E0AF69BC9779CDE8FD1579A92A10738DDEBB9EA16E459F280556C349EE9`; version `bazel-nostamp`; embedded STA `f8e13cbf12d02a07a2d1ec4a64f3e6985b747eab` |
| **Yosys** | `D:/tools/oss-cad-suite/bin/yosys.exe`; `sha 9A1513ABD0613ADE721C0D13D57772D1FE90AC8E952A59B0742A12E2C624FA98`; package `Yosys 0.69+154`; recorded genuine version `Yosys 0.33 (git sha1 2584903a060)`; `not invoked` in this package |
| **KLayout** | `D:/tools/KLayout/bin/klayout.sh`; not required for initial pilot (no DRC/LVS claim) |
| **PDK collateral** | `D:/tools/OpenROAD-flow-scripts/flow/platforms/nangate45/`; `FreePDK45` process; `NangateOpenCellLibrary_typical.lib`; `NangateOpenCellLibrary.tech.lef`; `setRC.tcl`; `rcx_patterns.rules`; `fastroute.tcl`; `tapcell.tcl`; `cells_adders.v`; `cells_latch.v`; `cells_clkgate.v`; `grid_strategy-M1-M4-M7.tcl`; no macro for `gcd`; no `fakeram` |
| **No external macros** | `no_external_macro: true`; `no_m1: true`; `no_production: true`; `no_modifications: true` |
| **No Evaluation M1** | `no_writes_changes_to_pre_existing_experiments_EVAL-M1`; `m1_executed: false`; pre-existing tree preserved; no ground truth/scoring/freeze/sealing/signing/activation |
| **Containment** | Preparation-only; no real execution; no real recovery; no approval/apply; `numeric_timing_comparison=NOT_EVALUATED`; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS` |

## 2. Repository, Branch, and Commit

| Field | Value |
|---|---|
| **Repository root** | `D:\SattvaRoute_publish` |
| **Working tree** | `git status --short` read-only; dirty/untracked work preserved; no git mutations in this milestone |
| **Branch** | `main` (inferred from repo structure; no git mutation performed) |
| **Commit identity** | `HEAD` read-only; exact commit SHA not overwritten; pre-existing state preserved |
| **No M1 paths** | `experiments/EVAL-M1`, `T-EVAL-M1`, `EVAL-M1-*`, `EVALUATION_M1_SEALED.md` absent from changes; `m1_executed: false` |

## 3. Permitted Execution Stages

The nine-stage bounded pilot scope (future separately authorized run only):

| Stage | Purpose | Recovery Allowed |
|---|---|---|
| ST-001 | Input validation | false |
| ST-002 | `check-yosys` | false |
| ST-003 | `check-openroad` | false |
| ST-004 | `synth` | false |
| ST-005 | `floorplan` | false |
| ST-006 | `place` | false |
| ST-007 | `cts` | false |
| ST-008 | `route` | false |
| ST-009 | `finish` + read-only timing audit | false |
| ST-010 | Evidence verification | false |
| ST-011 | Independent result review | false |

**Maximum run count:** `1`; `no_retry_without_new_authorization: true`; `no_resume_initial: true`; `no_recovery: true`

**Required resource limits** (to be frozen at separate owner authorization):
- `max_wall_time_seconds_per_run`: required positive finite; no default infinity
- `max_stage_timeout_seconds`: required positive finite; `SATTVA_JOB_TIMEOUT_SECS`, `timeout --kill-after`
- `max_total_cpu_seconds`: required
- `max_cpu_cores`: required
- `max_memory_bytes_per_process`: required
- `max_memory_bytes_total`: required
- `max_disk_bytes_output`: required
- `max_output_bytes_per_file`: required
- `max_output_files`: required
- `max_processes`: required
- `max_open_files`: required
- `max_stdout_stderr_bytes`: required
- `network_bytes`: `0` (no network in offline package; future run must enforce)
- `OMP_NUM_THREADS`: fixed
- `threads`: fixed

## 4. Stop Conditions

The following conditions stop the run immediately (no silent PASS):

- Preflight failure stops before any stage
- Any stage `rc` nonzero stops later stages
- Timeout with process-tree termination; no silent PASS
- Resource/timeout/sandbox unavailable stops run
- Symlink/junction/path escape stops run
- Source/PDK/tool hash mismatch stops run
- Unexpected M1/production/approval/recovery output stops run
- Missing/malformed/stale raw evidence stops run
- Operator stop; no retry without new authorization
- `no numeric_timing_comparison=PASS`
- `no timing_update→timing_qualification=PASS`
- `no timing_qualification→numeric_timing_comparison=PASS`
- `no overall→PASS` production
- `no CONDITIONAL PASS→PASS`

## 5. Containment Requirements

- Isolated run directory under `experiments/CONTROLLED_REAL_EDA_PILOT/RUNS/<run-id>` (future explicit authorization only)
- Read-only ORFS/PDK/source/tool (no modifications to `D:/tools`, repository, or global `/usr/local`)
- Output-only run directory (writes limited to run-internal directories; no production, no M1)
- No `apply`, no `approval`, no `approval_apply`, no `state/approval*`
- No network (no `git clone`, PDK download, `volare`, `pip`, `npm`, `curl`, `wget`, `make` network target)
- No destructive cleanup (`no rm`, `git reset`, `git checkout`, `git clean`, `git stash`)
- Preserve raw outputs, logs, provenance, original artifacts; `UNKNOWN`/`FAIL`/`NOT_EVALUATED` results retained
- `numeric_timing_comparison=NOT_EVALUATED`; no numeric promotions

## 6. Rollback and Failure Handling

- No destructive cleanup; no `rm`/`git reset`/`git checkout`/`git clean`/`git stash`
- Preserve partial outputs + raw + source snapshot; no source/production/PDK/tool/M1 modifications
- No recovery/apply/approval in initial pilot; failure `FAIL`/`UNKNOWN`/`NOT_EVALUATED`, not `PASS`
- Stop + kill process tree + preserve; operator resolution; no implicit retry
- `no UNKNOWN→PASS`; `no NOT_EVALUATED→PASS`; `no numeric promotions`

## 7. Explicitly Prohibited Actions

- No EDA in preparation; any EDA requires separate explicit owner authorization
- No real recovery; no `apply`/`approval`/`approval_apply`/`approved_change_reached=PASS`/`verify_recovery=PASS`
- No production RTL/netlist/SDC/LEF/Liberty/PVT/flow/benchmark/config changes; no global tool/PDK installation/modification; no network
- No Evaluation M1; no `m1_executed`; no ground truth/scoring/sealing/freeze/owner/signature/attestation/activation; no `CONDITIONAL_GO→PASS`; no `PENDING_OWNER_SIGNATURE` execution
- No fabricated owner signature/attestation; no fake authorization; no `PASS`/`CONDITIONAL PASS` promotion; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`; no `numeric_timing_comparison=PASS`; no `timing_update→timing_qualification=PASS`; no `timing_qualification→numeric`; no `overall→PASS` production; no `CONDITIONAL PASS→PASS`
- No `UNKNOWN_LIB_CELL`, no `PIN_ACCESS`, no `DRT-0073`, no `DRT-0305`, no `MISSING_*` with `PASS`
- No destructive cleanup; no git mutation; no commit/push/PR/merge/tag/publication

## 8. Exact Authorization Record Requiring Owner Action

The following record requires the authentic owner's voluntary action. **No signatures, credentials, or attestations are generated on the owner's behalf.**

```json
{
  "authorization_id": "<owner-provided-unique-id>",
  "authorization_version": "v1",
  "created_at_utc": "<owner-provided-RFC3339-timestamp>",
  "expires_at_utc": "<owner-provided-RFC3339-timestamp; invalid after expiration>",
  "revocation": {
    "revocable": true,
    "revoked": false,
    "revocation_epoch": "<integer>",
    "stop_condition": "any revocation immediate stop; no retry"
  },
  "authentic_owner_authorization": {
    "owner_identity": "<authentic responsible owner/user; not fabricated>",
    "owner_role": "string",
    "exact_scope_confirmation": "string; confirms exact pilot scope above",
    "authentication_evidence": "external secure authentic owner attestation/signature reference; no generated signature",
    "signature_or_attestation": "not generated; separate governance; `OWNER_REGISTRY`/`PENDING_OWNER_SIGNATURE` not execution auth; no M1",
    "timestamp_utc": "<RFC3339>",
    "non_m1_acknowledgement": true,
    "no_production_acknowledgement": true,
    "no_recovery_acknowledgement": true
  },
  "independent_reviewer_confirmation": {
    "reviewer": "fresh independent read-only reviewer; not author/corrector; no trust creator summary",
    "verdict": "PASS required for separate execution readiness; CONDITIONAL PASS not execution; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`",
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
    "yosys_version": "actual; recorded 0.33 separate from OSS CAD Suite 20260928; no `PASS`",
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
  "permitted_execution_stages": ["check-yosys", "check-openroad", "synth", "floorplan", "place", "cts", "route", "finish", "read-only `scripts/audit_timing.tcl`", "`timing_audit`, `timing_qualification`, `verify_run`, `diagnosis_agent`, independent verification; no KLayout DRC/LVS; no recovery"],
  "stage_semantics": "nine-stage pilot; eight ORFS stages + evidence/independent review; read-only timing audit not an additional ORFS stage; recovery disabled",
  "permitted_input_paths": ["read-only exact `gcd`, `nangate45`, ORFS, PDK, Liberty/LEF/GDS/CDL/RC/SPEF, no symlink/junction escape", "all actual files hash-bound"],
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
    "max_stage_timeout_seconds": "<required positive finite; `SATTVA_JOB_TIMEOUT_SECS`, `timeout --kill-after`>",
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
  "timeout_and_stop_conditions": ["preflight any failure stop no stage", "any stage rc nonzero stop", "timeout stop + kill process tree; no silent PASS", "resource/timeout/sandbox unavailable stop", "symlink/junction/path escape stop", "source/PDK/tool hash mismatch stop", "unexpected M1/production/approval/recovery output stop", "missing/malformed/stale raw evidence stop", "operator stop; no retry without new authorization", "no numeric_timing_comparison=PASS", "no timing_update->timing_qualification=PASS", "no timing_qualification->numeric_timing_comparison=PASS", "no overall->PASS production", "no CONDITIONAL PASS->PASS"],
  "evidence_retention_requirements": ["preserve originals; no raw replacement; no provenance rewriting", "fresh raw stdout/stderr + stage logs + stages.tsv + jobs.jsonl + run.json + preflight/postflight + cancellation + rc + timeouts", "raw reports + artifacts + artifact_sha256.txt + manifest + tool/input/config/PDN/SDC/Liberty/LEF/GDS/CDL/RC/SPEF hashes", "raw timing output + raw_output_sha256 + timing_audit/v2 + timing_qualification/v1 + opensta_revision=UNKNOWN if unknown", "no deletion; read-only independent recompute; cross-run isolation; no fabricated results; numeric_timing_comparison=NOT_EVALUATED"],
  "rollback_and_failure_handling": ["no destructive cleanup; no rm/git reset/checkout/clean/stash", "preserve partial outputs + raw + source snapshot; no source/production/PDK/tool/M1 modifications", "no recovery/apply/approval in initial pilot; failure FAIL/UNKNOWN/NOT_EVALUATED not PASS", "stop + kill process tree + preserve; operator resolution; no implicit retry", "no UNKNOWN->PASS; no NOT_EVALUATED->PASS; no numeric promotions"],
  "explicitly_prohibited_actions": ["no EDA in preparation; any EDA requires separate explicit owner authorization", "no real recovery; no apply/approval/approval_apply/approved_change_reached=PASS/verify_recovery=PASS", "no production RTL/netlist/SDC/LEF/Liberty/PVT/flow/benchmark/config changes; no global tool/PDK installation/modification; no network", "no Evaluation M1; no m1_executed; no ground truth/scoring/sealing/freeze/owner/signature/attestation/activation; no CONDITIONAL_GO->PASS; no PENDING_OWNER_SIGNATURE execution", "no fabricated owner signature/attestation; no fake authorization; no PASS/CONDITIONAL PASS promotion; no UNKNOWN->PASS; no NOT_EVALUATED->PASS; no numeric_timing_comparison=PASS; no timing_update->timing_qualification=PASS; no timing_qualification->numeric; no overall->PASS production; no CONDITIONAL PASS->PASS", "no UNKNOWN_LIB_CELL, no PIN_ACCESS, no DRT-0073, no DRT-0305, no MISSING_* PASS", "no destructive cleanup; no git mutation; no commit/push/PR/merge/tag/publication"],
  "authentic_owner_authorization_requirements": "separate authentic owner/user; no generated signature; exact scope + toolchain + stages + paths + run count + resources + timeouts + evidence + rollback + prohibitions + expiry + revocation; no CONDITIONAL PASS inference; no real owner in this package",
  "independent_reviewer_confirmation_requirements": "fresh independent read-only; no author self-verification; no creator trust; strict evidence; no source changes; no EDA; `PASS`,`FAIL`,`PARTIAL`,`UNVERIFIED`,`BLOCKED`,`STALE`; no numeric promotion; `numeric_timing_comparison=NOT_EVALUATED`",
  "expiration": {"expires_at_utc": "required", "no_use_after_expiration": true, "revalidate_toolchain_hashes_at_execution": true, "revalidate_source_snapshot_at_execution": true},
  "revocation_conditions": ["owner revokes", "scope/toolchain/source/input hash changes", "output/M1/production/approval/unknown violation", "resource/timeout/sandbox unavailable", "independent review no longer PASS", "authorization_id already consumed", "expiration"]
}
```

**This authorization record is a specification requiring the authentic owner's voluntary action. No signatures, credentials, or attestations are generated on the owner's behalf. The owner must independently review, sign, and apply this record through their own governance channels.**

## 9. Three Independent States (to be verified by owner + fresh reviewer)

| State | Status (pre-owner-action) |
|---|---|
| **Technical readiness** | `CONDITIONAL PASS` (authorization package completeness; not `PASS`; no execution authorization) |
| **Owner authorization status** | `OWNER_AUTHORIZATION_PENDING_FRESH` (separate authentic owner authorization required; no signatures/attestations generated in this package) |
| **Real EDA execution status** | `EXECUTION_NOT_AUTHORIZED; EXECUTION_NOT_RUN` (no stage launched, no EDA, no recovery, no approval/apply, no M1, no production changes) |

## 10. Next Action and Responsible Party

- **Next action:** Authentic owner reviews the authorization handoff above, provides `authorization_id`, `owner_identity`, `exact_scope_confirmation`, and `signature_or_attestation` through their own governance channel; obtains fresh independent reviewer PASS on the final authorization package.
- **Responsible party:** Authentic owner / separate governance body.
- **No automatic promotion:** `PARTIAL` or `CONDITIONAL PASS` does not promote to `PASS` without owner authorization + fresh reviewer PASS.

---

**End of Owner Authorization Handoff.**
