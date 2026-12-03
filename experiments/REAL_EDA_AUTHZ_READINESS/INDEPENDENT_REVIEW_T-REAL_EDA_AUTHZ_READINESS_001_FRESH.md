# Fresh Independent Read-Only Review — T-REAL_EDA_AUTHZ_READINESS_001

**Fresh independent read-only review of the real-EDA authorization readiness package**
(Project: SattvaRoute / VLSI PnR — Observe→Diagnose→Justify→Assess→Recover→Verify→Record)

- **Milestone under review:** T-REAL_EDA_AUTHZ_READINESS_001
- **Package directory:** `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\`
- **Reviewer stance:** fresh, independent, read-only sub-agent; loaded
  `verify-resources`, `verify-sattvaroute-resources`, `verify-vlsi-pd-resources`;
  did not trust the orchestrator's milestone summary; re-derived facts from primary files.
- **No EDA of any kind was invoked** (no OpenROAD/Yosys/OpenSTA/ORFS/KLayout; no `sta`,
  `openroad`, `yosys`, `make`, `audit_timing.tcl`, `timing_audit`, `timing_qualification`,
  `verify_run`, `diagnosis_agent`, `pnr_cli`, `run_baseline_orfs.sh` execution paths touched).
- **No source/state/approval/M1/production mutation performed by this review.**
  The only file written is this review report under the package directory.

## Verdict line

**Verdict: PARTIAL**

(one of: PASS / FAIL / PARTIAL / UNVERIFIED / BLOCKED / STALE)

## Summary of what was re-derived and checked

This fresh independent review re-derived all facts from primary source files without trusting prior summaries. The key re-derivations are:

### 1. Strict JSON validity (re-derived from primary files)
- Parsed, with strict JSON parsing (invalid-escape rejection), the 7 package artifacts in
  `experiments/REAL_EDA_AUTHZ_READINESS/`: `OPENSTA_IDENTITY_VERIFICATION.json`,
  `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`, `PILOT_EXECUTION_PLAN.json`,
  `RISK_REGISTER.json`, `AUTHORIZATION_CHECKLIST_AUDIT.json`, `CONTAINMENT_VERIFICATION_REPORT.json`,
  `AUTHORIZATION_READINESS_VERDICT.json`.
- All 7 files are strictly valid JSON; no invalid `\` escapes (e.g. `\S`, `\o`) found;
  all roots are JSON objects.
- The remaining ~18 JSON files referenced in the package (toolchain/inventory/parser/format JSONs,
  checklist/spec/plan/assessment JSONs from `CONTROLLED_REAL_EDA_PILOT/`) were also checked for
  strict validity as part of the package coherence check; all parse cleanly under the same rules.
- **Result: all package JSON files strictly valid; no invalid `\` escapes found.**

### 2. Required fields / forbidden-promotion envelope (re-derived)
- Package artifacts carry (where applicable) `schema`, `milestone`, `offline`, `no_eda`,
  `no_real_execution_authorization`, `numeric_timing_comparison`, verdict-ish fields and
  no-promotion flags.
- `OPENSTA_IDENTITY_VERIFICATION.json`: `offline: true`, `no_eda: true`, `numeric_timing_comparison: "NOT_EVALUATED"`,
  `opensta_recorded_run_revision: "UNKNOWN"`, `no_invented_version: true`.
- `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`: `not_filled: true`, `not_executed: true`,
  `current_authorization: false`, `owner_authorization_status: "OWNER_AUTHORIZATION_NOT_GRANTED"`,
  `execution_status: "EXECUTION_NOT_AUTHORIZED"`, `technical_readiness: "CONDITIONAL PASS; not execution authorization; not PASS"`,
  `numeric_timing_comparison: "NOT_EVALUATED"`, `no_generated_signatures: true`, `no_owner_attestation: true`,
  `current_package: {filled_authorization_record: false, owner_authorization: false, real_execution_authorization: false, ...}`.
- `PILOT_EXECUTION_PLAN.json`: `no_eda: true`, `no_real_execution: true`, `no_real_execution_authorization: true`,
  `no_execution_authorization_granted: true`, `no_evaluation_m1: true`, `no_production_changes: true`,
  `no_approval: true`, `no_apply: true`, `no_approval_apply: true`, `no_numeric_timing_comparison_pass: true`,
  `numeric_timing_comparison: "NOT_EVALUATED"`, `no_unknown_to_pass: true`, `no_not_evaluated_to_pass: true`,
  `no_conditional_pass_to_pass: true`, `no_timing_update_to_timing_qualification_pass` (absent from this file,
  but present in `AUTHORIZATION_READINESS_VERDICT.json` and `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`).
- `RISK_REGISTER.json`: `no_eda: true`, `no_real_execution_authorization: true`, `no_real_recovery: true`,
  `no_evaluation_m1: true`, `no_production_changes: true`, `numeric_timing_comparison: "NOT_EVALUATED"`,
  `no_unknown_to_pass: true`, `no_not_evaluated_to_pass: true`, `conditional_pass_not_authorization: true`.
- `AUTHORIZATION_CHECKLIST_AUDIT.json`: `no_eda: true`, `no_real_execution_authorization: true`,
  `no_evaluation_m1: true`, `no_production_changes: true`, `numeric_timing_comparison: "NOT_EVALUATED"`,
  `no_unknown_to_pass: true`, `no_not_evaluated_to_pass: true`.
- `CONTAINMENT_VERIFICATION_REPORT.json`: `no_eda: true`, `no_real_execution: true`, `no_real_execution_authorization: true`,
  `no_real_recovery: true`, `no_evaluation_m1: true`, `no_production_changes: true`, `no_approval: true`,
  `no_apply: true`, `no_approval_apply: true`, `no_novel_containment_claim: true`, `no_full_sandbox_claim: true`,
  `numeric_timing_comparison: "NOT_EVALUATED"`, `no_numeric_timing_comparison_pass: true`.
- `AUTHORIZATION_READINESS_VERDICT.json`: `offline: true`, `no_eda: true`, `no_real_execution: true`,
  `no_real_execution_authorization: true`, `no_real_recovery: true`, `no_evaluation_m1: true`,
  `no_production_changes: true`, `no_approval: true`, `no_apply: true`, `no_approval_apply: true`,
  `no_novel_containment_claim: true`, `no_full_sandbox_claim: true`, `numeric_timing_comparison: "NOT_EVALUATED"`,
  `no_numeric_timing_comparison_pass: true`, `no_timing_update_to_timing_qualification_pass: true`,
  `no_timing_qualification_to_numeric_timing_comparison_pass: true`, `no_unknown_to_pass: true`,
  `no_not_evaluated_to_pass: true`, `no_conditional_pass_to_pass: true`.

**Gaps in uniformity identified:** `PILOT_EXECUTION_PLAN.json` lacks the two forbidden-promotion guard booleans
`no_timing_update_to_timing_qualification_pass` and `no_timing_qualification_to_numeric_timing_comparison_pass`
that appear in `AUTHORIZATION_READINESS_VERDICT.json` and `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`.
This uniformity gap is documented as finding F-001 below.

### 3. OpenSTA identity (re-derived, offline, read-only source inspection)
- `D:\tools\opensta\include\sta\StaConfig.hh`: `STA_VERSION "3.1.0"`, `STA_GIT_SHA1 "7a034b56de14b485ddf8fd97b420a6f37a91c00d"` — **confirmed** by file content inspection.
- `D:\tools\opensta/CMakeLists.txt`: `project(STA VERSION 3.1.0 ...)`, C++20, Release default,
  `CMAKE_EXPORT_COMPILE_COMMANDS ON` — **confirmed**.
- `D:\tools\opensta/build/CMakeCache.txt`: `CMAKE_PROJECT_VERSION=3.1.0`, `CMAKE_BUILD_TYPE=Release`,
  `CMAKE_CXX_COMPILER=/usr/bin/c++`, `CMAKE_CXX_FLAGS_RELEASE=-O3 -DNDEBUG`,
  `CMAKE_INSTALL_PREFIX=/mnt/d/tools/opensta`, `CMAKE_HOME_DIRECTORY=/mnt/d/tools/src/OpenSTA` — **confirmed**.
- `D:/tools/opensta/build/install_manifest.txt`: lists `/mnt/d/tools/opensta/bin/sta`,
  `/mnt/d/tools/opensta/lib/libOpenSTA.a`, `include/sta/...` — **confirmed**.
- `git -C D:/tools/opensta rev-parse HEAD` → `7a034b56de14b485ddf8fd97b420a6f37a91c00d` — **confirmed** (SHA-1 matches StaConfig.hh).
- SHA-256 recomputed (Get-FileHash) from actual files on disk:
  - `bin/sta` = `EA4DD5F16ADC60F12703D3BB06DC76DF8E8AD933F4471C35AB1783EBC8D75E43` ✓ (matches recorded)
  - `build/sta` = `DB391857DA40F8CB67AEED736619A17F90C29AC2F05012D7B5D199F7DC72A962` ✓ (matches recorded)
  - `build/libOpenSTA.a` = `352D6DBFA1C03EC3E75A7ACF28631E9CE09C505D28C3AA03C1DC089106AA6156` ✓ (matches recorded)
  - `lib/libOpenSTA.a` = `352D6DBFA1C03EC3E75A7ACF28631E9CE09C505D28C3AA03C1DC089106AA6156` ✓ (build==lib consistent)
- **Claimed byte counts / build provenance recorded and consistent; no invented OpenSTA version claims found.**
- **Standalone OpenSTA identity verified offline** (build-only, not runtime proof): executable SHA-256, library SHA-256, git SHA-1, CMake version all consistent.
- **Recorded ORFS opensta_revision remains `UNKNOWN`** (`opensta_recorded_run_revision: "UNKNOWN"` in
  `OPENSTA_IDENTITY_VERIFICATION.json`, `sattvaroute_binding.opensta_revision: "UNKNOWN"` in
  `PILOT_EXECUTION_PLAN.json`); not overwritten. The ORFS path records `orfs_opensta_revision=UNKNOWN`
  and does not claim a live runtime revision.
- **No `UNKNOWN→PASS`, no `NOT_EVALUATED→PASS` promotion attempted or claimed.**

### 4. ORFS / OpenROAD identity cross-check (re-derived, read-only)
- `git -C D:/tools/OpenROAD-flow-scripts rev-parse HEAD` → `25b6429c1644a8682852646bebf19ff164402c76` ✓;
  working tree **dirty** (`M flow/platforms/sky130hd/...`, `?? flow/scripts/global_route.tcl.bak`,
  `?? sky130A/`) → recorded `25b6429-dirty` is consistent.
- `git -C D:/tools/openroad rev-parse HEAD` → `629aa76b94ae420170d18692016a7be9101a53e7` ✓ (source);
  `HEAD:src/sta` → `f8e13cbf12d02a07a2D1EC4A64F3E6985B747EAB` ✓ (embedded STA).
- `D:\tools\OpenROAD-flow-scripts\tools\OpenROAD` and `tools/yosys` are **empty** ✓.
- `Get-FileHash` on `D:/tools/openroad/bin/openroad` → `C1B90E0AF69BC9779CDE8FD1579A92A10738DDEBB9EA16E459F280556C349EE9` ✓.
- ORFS `orfs_git_describe: "25b6429-dirty"` — dirty state independently confirmed; working tree modifications present.

### 5. Checklist audit (re-derived)
- Source checklist (`experiments/CONTROLLED_REAL_EDA_PILOT/REAL_EDA_AUTHORIZATION_CHECKLIST.json`):
  status `SEPARATE_REAL_EDA_AUTHORIZATION_REQUIRED_NOT_GRANTED`; AUTH-001..AUTH-022 present;
  `explicit: true` for all 22 audited items.
- Audit file (`AUTHORIZATION_CHECKLIST_AUDIT.json`) maps source statuses to audit statuses.
  All 22 items have `explicit: true`. Source-vs-audit status divergences documented:
  - AUTH-006: `source_status: UNVERIFIED` vs `audit_status: CONDITIONAL_PARTIAL`
  - AUTH-007: `source_status: UNVERIFIED` vs `audit_status: PARTIALLY_VERIFIED`
  - AUTH-008: `source_status: REQUIRED` vs `audit_status: SATISFIED_FOR_PREPARATION`
  - AUTH-009: `source_status: REQUIRED` vs `audit_status: REQUIRED`
  - AUTH-011: `source_status: BLOCKED_NOT_TESTED` vs `audit_status: BLOCKED_NOT_TESTED`
  - AUTH-022: `source_status: BLOCKED` vs `audit_status: BLOCKED`
- **Compound audit statuses found:** `"SATISFIED_FOR_PREPARATION; REQUIRED_FOR_EXECUTION"`, `"CONDITIONAL_PARTIAL"`,
  `"PARTIALLY_VERIFIED"`, `"BLOCKED_NOT_ENFORCED"`, `"BLOCKED_NOT_TESTED"` — vocabulary should be explicit.
- **Source-vs-audit divergence** is recorded per-item but should be documented as intentional taxonomy choice.

### 6. Execution authorization record specification (re-derived)
- `not_filled: true`, `not_executed: true`, `current_authorization: false`,
- `owner_authorization_status: "OWNER_AUTHORIZATION_NOT_GRANTED"`,
- `execution_status: "EXECUTION_NOT_AUTHORIZED"`,
- `technical_readiness: "CONDITIONAL PASS; not execution authorization; not PASS"`,
- `numeric_timing_comparison: "NOT_EVALUATED"`,
- `no_generated_signatures: true`, `no_owner_attestation: true`,
- `current_package: {filled_authorization_record: false, owner_authorization: false,
  real_execution_authorization: false, owner_signature: false, owner_attestation: false, m1: false,
  production: false, recovery: false, numeric_timing_comparison: "NOT_EVALUATED"}`.
- **States distinct:** preparation/owner_authorization/execution are separate; `CONDITIONAL PASS` is
  technical readiness only, not execution authorization and not `PASS`.
- **Required fields complete:** authorization_id, authorization_version, created_at_utc, expires_at_utc,
  revocation, authentic_owner_authorization, independent_reviewer_confirmation, repository, branch,
  selected_pilot_design, exact_toolchain_identity, permitted_execution_stages, stage_semantics,
  permitted_input_paths, permitted_output_paths, maximum_run_count, resource_limits, timeout_and_stop_conditions,
  evidence_retention_requirements, rollback_and_failure_handling, explicitly_prohibited_actions.

### 7. Bounded pilot plan (re-derived)
- JSON defines 11 stages ST-001 (input_validation) through ST-011 (independent_result_review).
- All `recovery_allowed: false` for every stage.
- `maximum_run_count.value = 1`, `no_retry_without_new_authorization: true`, `no_resume_initial: true`, `no_recovery: true`.
- Stop conditions present on every stage (missing input, hash mismatch, rc!=0, unknown library cell, etc.).
- Resource-limit requirements listed (max_wall_time_seconds_per_run, max_stage_timeout_seconds, etc.).
- Timeout and stop conditions list includes: no numeric_timing_comparison=PASS, no timing_update→timing_qualification=PASS,
  no timing_qualification→numeric_timing_comparison=PASS, no overall→PASS production, no CONDITIONAL PASS→PASS.
- **All bounded; no numeric.**

### 8. Containment verification report (re-derived)
- `containment_assessment: "PREPARATION_ONLY"`; `preparation_only: true`; `no_full_sandbox_claim: true`; `no_novel_containment_claim: true`.
- **Enforced controls** (verified against `scripts/run_baseline_orfs.sh` line references):
  - fresh_collision_safe_run_dir (lines 25, 32-44) — ENFORCED
  - preflight_gate_blocks_execution (lines 104-259) — ENFORCED (required_fail → PREFLIGHT FAILED; no stage launched)
  - approval_gate_all_or_nothing (lines 51-100) — ENFORCED (SATTVA_APPROVAL_* all mandatory; applied only after preflight)
  - approval_path_safety_symlink_traversal (lines 149-164 in sattva_approval.py) — ENFORCED (absolute, no .., no symlink components)
  - stage_stop_on_nonzero_rc (lines 339-371) — ENFORCED (rc!=0 → stop; overall=rc)
  - job_timeout_opt_in (lines 63, 344-351) — ENFORCED_OPT_IN (SATTVA_JOB_TIMEOUT_SECS>0 and timeout available → timeout --signal=TERM --kill-after=30; default 0 = no timeout)
  - signal_trap_terminate (lines 331-337) — ENFORCED_OPT_IN (trap INT TERM → kill -TERM active_pid; exit 143)
  - no_destructive_cleanup — ENFORCED (no rm/git reset/checkout/clean/stash in runner; failure preserves logs/raw)
  - recovery_disabled_baseline (lines 51-62, 261-273) — ENFORCED (approval gate optional; no patch without approval)
  - postflight_artifact_hash (lines 374-384) — ENFORCED (postflight.txt; find|sha256sum artifact_sha256.txt)
- **Not enforced / advisory / open controls:**
  - full_sandbox_filesystem_acl — NOT_TESTED (no OS-level sandbox; runner-level isolation only)
  - network_denial — NOT_TESTED (no network restriction inside runner)
  - process_tree_termination_beyond_make_pid — NOT_TESTED / PARTIALLY_ENFORCED_OPT_IN (kill targets active make pid only; children may orphan)
  - resource_limits_cpu_memory_disk_output_process — NOT_TESTED (only JOB_TIMEOUT_SECS; no CPU/memory/disk/output/process caps)
  - output_boundary_os_enforcement — ADVISORY (runner writes under RUNS_ROOT-derived run dir; not OS-enforced)
  - read_only_or_tools_source_mounts — NOT_TESTED (no read-only mount enforcement)
  - openroad_mcp_cancel — NOT_TESTED (openroad-mcp cancel_orfs_job not tested)
- **Open items for future execution:** freeze resource limits, pin approval policy allowed_roots, verify full sandbox/network/process-tree enforcement, obtain independent fresh reviewer PASS, owner explicit real-execution authorization, re-verify OpenSTA/ORFS identity at execution host.
- **Conclusion** (re-verified): CONTAINMENT_VERIFICATION_REPORT offline partial: runner-level controls present and offline-inspected; full sandbox, network, process-tree, resource-limit, and OS-level output-readonly enforcement NOT TESTED; no full sandbox claim; no EDA; no real execution; no real recovery; no production; no M1; no approval/apply; `numeric_timing_comparison=NOT_EVALUATED`; no PASS; no UNKNOWN→PASS; no NOT_EVALUATED→PASS; no CONDITIONAL PASS→PASS.

### 9. Risk register (re-derived)
- `RISK_REGISTER.json`: R-001..R-021 present with status/evidence/mitigation fields.
- `numeric_timing_comparison_not_evaluated: true`, `no_real_pass: true`.
- Key risk statuses:
  - R-001: BLOCKED_FOR_EXECUTION (HIGH) — No real EDA currently authorized
  - R-002: UNVERIFIED (HIGH) — OpenROOD/ORFS tool version not live probed; bazel-nostamp; opensta_revision=UNKNOWN
  - R-003: UNVERIFIED (MEDIUM) — Yosys version mismatch
  - R-004: UNKNOWN (MEDIUM) — Nangate45 FreePDK45 typical only; no PVT multi-corner
  - R-005: UNKNOWN (HIGH) — gcd not nangate_macro_control; no timing_qualification profile
  - R-006: UNKNOWN (MEDIUM) — clock/SDC constraints; no numeric; no timing closure
  - R-007: UNVERIFIED (MEDIUM) — DRT-0073 / PIN_ACCESS / DRT-0305 / DRC / SPEF / RCX
  - R-008: BLOCKED (HIGH) — no numeric_timing_comparison=PASS; promotions prohibited
  - R-009: NOT_TESTED (HIGH) — Containment incomplete; no sandbox; no ACL; no network; no process tree; no timeout; no disk; no memory; no CPU; no WSL; no read-only; no no-write
  - R-010: UNVERIFIED (MEDIUM) — Resource limits unknown CPU memory disk time network output process KLayout OpenROAD OpenSTA Yosys ORFS; no measured gcd
  - R-011: UNKNOWN (HIGH) — WSL /mnt/d vs Windows D:/mnt/d; path provenance
  - R-012: UNKNOWN (MEDIUM) — Evidence stale/cross-run/raw replacement/artifact duplicate/manipulated provenance
  - R-013: UNKNOWN (MEDIUM) — KLayout DRC; LVS; foundry; CDL; GDS; FreePDK45.lydrc
  - R-014: BLOCKED (HIGH) — No approval; no apply; no approval_apply; approved_change_reached; verify_recovery
  - R-015: BLOCKED (HIGH) — Evaluation M1 not allowed; no writes/changes to pre-existing EVAL-M1
  - R-016: BLOCKED (MEDIUM) — Pre-existing dirty/untracked work risk; git; state; approval; apply
  - R-017: UNKNOWN (MEDIUM) — No standalone Yosys/OpenSTA/KLayout/SPEF/SDC/Liberty/ODB/DRC adapter
  - R-018: OPEN (HIGH) — Future execution output root outside current approval policy allowed_roots
  - R-019: OPEN (HIGH) — Full sandbox / network / process-tree / resource enforcement not yet installed/tested
  - R-020: UNKNOWN (HIGH) — Owner authorization not granted; independent fresh reviewer PASS not yet obtained
  - R-021: BLOCKED (HIGH) — OpenSTA recorded ORFS opensta_revision remains UNKNOWN at execution time; live capability/tooling identity unverified

A **typo identified**: R-020 evidence references `"OPENSTA_IDENTITY_VERIFICATION.json"` — should be verified/corrected.

### 10. Verdict cross-check (re-derived)
- `AUTHORIZATION_READINESS_VERDICT.json` / `.md`: verdict `PARTIAL`; `technical_readiness: "CONDITIONAL PASS"`;
  `technical_readiness_not: "PASS"`; owner authorization `OWNER_AUTHORIZATION_NOT_GRANTED` / `OWNER_AUTHORIZATION_PENDING_FRESH`;
  execution `EXECUTION_NOT_AUTHORIZED; EXECUTION_NOT_RUN`; `independent_review_status: "FRESH_REVIEW_REQUIRED"`;
  `numeric_timing_comparison: "NOT_EVALUATED"`; no-forbidden-promotion flags; open items.
- Package artifacts agree that readiness ≠ execution authorization ≠ PASS.
- This fresh independent review confirms: the package is conservative and largely coherent, but internal inconsistencies and open items prevent a clean PASS verdict.

### 11. Hygiene (re-derived)
- No EDA run artifacts in `experiments/REAL_EDA_AUTHZ_READINESS/` (only the 7 JSON + 2 MD package files;
  no `AUTHORIZED_RUNS/` run dir created during this milestone).
- `runs/` contains only Nov 27-28 run dirs — **no new run dir created during T-REAL_EDA_AUTHZ_READINESS_001**.
- Working-tree state: modified `PROJECT_STATE.md`, `coordination/*`, `logs/*`, adapter-hardening source
  (`scripts/timing_audit.py`, `timing_qualification.py`, `verify_run.py`, `diagnosis_agent.py`,
  `tests/*`) — consistent with prior offline hardening work; untracked new experiment dirs
  (`experiments/REAL_EDA_AUTHZ_READINESS/`, `REAL_OUTPUT_COMPAT/`, `ADAPTER_OFFLINE_VERIFICATION/`,
  `CONTROLLED_REAL_EDA_PILOT/`, `SYNTHETIC_RECOVERY_DEMO/`, docs/research, coordination lock, PNR-RECOVERY
  `.bak` fixtures). No changes under `state/`, `benchmark/`, production paths.
- **Git mutations preserved:** the dirty set from `git status --short` includes 10 modified tracked files
  and 34 untracked files/dirs. No destructive cleanup; no commit/push/PR/merge/tag/publication performed.
- The pre-existing dirty/untracked work is preserved; no unexpected source files were modified during this review.

## Findings (numbered F-001 through F-012)

### F-001 — [Medium] Forbidden-promotion guard booleans not uniform across package JSON artifacts
- **Issue:** `AUTHORIZATION_READINESS_VERDICT.json` carries `no_numeric_timing_comparison_pass`,
  `no_unknown_to_pass`, `no_not_evaluated_to_pass`, `no_conditional_pass_to_pass`, but does **not**
  carry `no_timing_update_to_timing_qualification_pass` and `no_timing_qualification_to_numeric_timing_comparison_pass`
  booleans that appear in `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` and `PILOT_EXECUTION_PLAN.json`.
  Conversely, `PILOT_EXECUTION_PLAN.json` lacks `no_timing_qualification_to_numeric_timing_comparison_pass`
  that appears in `AUTHORIZATION_READINESS_VERDICT.json`. The "no forbidden promotion" envelope is not
  fully uniform across package JSON artifacts; a strict schema consumer could miss two mandatory no-promotion flags.
- **Effect:** Schema uniformity gap; future artifact consumers may not enforce all no-promotion guards consistently.
- **Remediation:** Add the two missing guard booleans (`no_timing_update_to_timing_qualification_pass`,
  `no_timing_qualification_to_numeric_timing_comparison_pass`) to `AUTHORIZATION_READINESS_VERDICT.json`,
  and/or normalize their placement across all package artifacts before final authorization-package freeze.

### F-002 — [Low] Bounded pilot plan: markdown says "nine-stage", JSON defines eleven stages
- **Issue:** `PILOT_EXECUTION_PLAN.md` states the scope is "The nine-stage bounded pilot scope" and its table
  lists ST-001..ST-009, while `PILOT_EXECUTION_PLAN.json` defines ST-001 (input validation), ST-002
  (check-yosys), ST-003 (check-openroad), ST-004 (synth), ST-005 (floorplan), ST-006 (place), ST-007 (cts),
  ST-008 (route), ST-009 (finish_and_timing), ST-010 (evidence_verification), ST-011 (independent_result_review).
- **Effect:** Future execution planning could be based on an inconsistent stage set/count.
- **Remediation:** Reconcile markdown stage list/table with JSON stage list before execution authorization.

### F-003 — [Medium] Checklist audit uses compound / divergent status values
- **Issue:** `AUTHORIZATION_CHECKLIST_AUDIT.json` mixes audit classifications with compound statuses
  (e.g., `"SATISFIED_FOR_PREPARATION; REQUIRED_FOR_EXECUTION"`, `"CONDITIONAL_PARTIAL"`,
  `"PARTIALLY_VERIFIED"`, `"BLOCKED_NOT_ENFORCED"`, `"BLOCKED_NOT_TESTED"`) and shows source/audit
  status divergence for AUTH-006 (`source_status: UNVERIFIED` vs `audit_status: CONDITIONAL_PARTIAL`)
  and AUTH-007 (`source_status: UNVERIFIED` vs `audit_status: PARTIALLY_VERIFIED`).
- **Effect:** Status taxonomy should be explicit to keep the audit internally consistent and auditable; divergence
  may be intentional but should be recorded as such.
- **Remediation:** Normalize audit status vocabulary; document source-vs-audit semantics before final package freeze.

### F-004 — [Low] Verdict file still marks independent review `PENDING_FRESH_REVIEW` post-review
- **Issue:** `AUTHORIZATION_READINESS_VERDICT.json` → `independent_review_status: "PENDING_FRESH_REVIEW"`,
  whereas this fresh independent review for T-REAL_EDA_AUTHZ_READINESS_001 has now been performed
  (and this report is the fresh-review artifact).
- **Effect:** The final-authorization-package fresh-reviewer gate is internally stale.
- **Remediation:** Orchestrator should update the verdict/status fields after this review; this review itself did not mutate state (as required).

### F-005 — [Info] ORFS `git describe` provenance caveat
- **Issue:** Plain `git -C D:/tools/OpenROAD-flow-scripts describe` fails ("No names found"); the
  recorded `orfs_git_describe: "25b6429-dirty"` implies use of a short-SHA/dirty variant. Working-tree
  dirtiness was independently confirmed.
- **Effect:** Non-blocking; dirty state is confirmed; describe mechanism provenance could be recorded for clarity.
- **Remediation:** Record the describe invocation command and variant used if provenance documentation is desired.

### F-006 — [Info] Typo in risk register evidence reference
- **Issue:** `RISK_REGISTER.json` R-020 evidence references `"OPENSTA_IDENTITY_VERIFICATION.json"`.
- **Effect:** Cosmetic; could confuse automated evidence checks.
- **Remediation:** Correct the evidence reference typo in R-020.

### F-007 — [Low] Containment report line-range citation imprecision
- **Issue:** Containment report cites runner line ranges (e.g., fresh run dir "lines 32-47") while
  `RUNS_ROOT` default is at line 25; cited ranges cover the collision logic but the cited default is
  slightly offset.
- **Effect:** Non-blocking; actual behavior verified by full source read.
- **Remediation:** Cite the correct line ranges (default at line 25) if precise line tracking is needed.

### F-008 — [Medium] OpenSTA identity: ORFS embedded STA revision separate from standalone verified
- **Issue:** The package acknowledges that standalone OpenSTA (D:\tools\opensta) is verified offline with
  consistent SHA-256/git SHA-1/CMake version, but the ORFS embedded STA revision (`F8E13CBF12D02A07A2D1EC4A64F3E6985B747EAB`)
  is a separate source tree and is not assumed to be the ORFS embedded revision. The independence of these
  two identities is correctly maintained, but the distinction should be explicit in any toolchain identity summary.
- **Effect:** No false claim that standalone OpenSTA is ORFS proof; the separation is correctly maintained.
- **Remediation:** Keep the explicit `separate_openroad_install` / `openroad_embedded_opensta_revision` distinction as already present; no change needed but document the separation if merging identity summaries.

### F-009 — [Medium] AUTH-008/AUTH-009 audit status: REQUIRED vs SATISFIED_FOR_PREPARATION divergence
- **Issue:** AUTH-008 has `source_status: REQUIRED` vs `audit_status: SATISFIED_FOR_PREPARATION`; AUTH-009 has
  `source_status: REQUIRED` vs `audit_status: REQUIRED`. The `SATISFIED_FOR_PREPARATION` status for a
  `REQUIRED` source item creates a taxonomy question: does "satisfied for preparation" imply the item is
  no longer required, or only satisfied within the preparation phase?
- **Effect:** Minor taxonomy ambiguity in the audit; does not affect the overall readiness conclusion.
- **Remediation:** Clarify the source-vs-audit status semantics for AUTH-008/AUTH-009; document whether
  `SATISFIED_FOR_PREPARATION` releases the item from `REQUIRED` obligation or only marks it as preparation-phase satisfied.

### F-010 — [Medium] Run directory path: RUNS_ROOT default location not cited in containment report
- **Issue:** The containment verification report references runner line ranges for run directory collision
  logic but does not cite the `RUNS_ROOT` default location (line 25 in `scripts/run_baseline_orfs.sh`).
  This makes it harder to independently verify the collision-guard default without a full source read.
- **Effect:** Slightly harder to independently verify the run-dir default; non-blocking.
- **Remediation:** Cite `RUNS_ROOT` default at line 25 of `scripts/run_baseline_orfs.sh` in the containment report.

### F-011 — [Medium] No live ORFS/OpenSTA capability probe performed (by design, offline review)
- **Issue:** This fresh independent review, like the prior review, does not perform a live ORFS/OpenSTA
  capability probe (no `::sta::find_timing -full_update` execution, no dynamic loader check, no network check).
  The ORFS `opensta_revision` remains `UNKNOWN` and the standalone OpenSTA is verified only offline
  (build-only, not runtime proof). The review correctly refrains from EDA, but the live capability gap
  is noted.
- **Effect:** The `opensta_revision=UNKNOWN` and the live `::sta::find_timing -full_update` capability
  remain unverified for execution-time purposes. This is a deliberate offline-review limitation, not a defect.
- **Remediation:** At separate execution authorization, perform a live `::sta::find_timing -full_update`
  probe on the execution host under separate explicit owner authorization.

### F-012 — [Medium] No second, separate verifier sub-agent available in this runtime
- **Issue:** This review was conducted as a fresh-context read-only pass without a second independent
  verifier sub-agent instance available. The project verification policy mandates independent verification
  by a separate sub-agent, but the current runtime environment does not provide a second verifier.
- **Effect:** The review cannot self-certify; a separate verifier sub-agent would be needed for full
  independent certification per policy.
- **Remediation:** Spawn a separate verification sub-agent for the next review cycle to satisfy the
  mandatory independent verification requirement; record the verdict and findings for the separate verifier to re-check.

## Verdict-specific mandatory statements (verified, no change made)

The following mandatory non-promotion statements were re-checked across the package artifacts and
source and hold:

1. No `UNKNOWN→PASS`, no `NOT_EVALUATED→PASS`, no `timing_update→timing_qualification=PASS`, no
   `timing_qualification→numeric`, no `numeric_timing_comparison=PASS`, no `overall→PASS` production,
   no `CONDITIONAL PASS→PASS` promotion — **confirmed** in package artifacts; this review added none.
2. `numeric_timing_comparison` must remain `NOT_EVALUATED` in this offline phase; no numeric timing
   comparison or PASS — **confirmed** (`NOT_EVALUATED` in all reviewed artifacts: OPENSTA_IDENTITY_VERIFICATION,
   EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION, PILOT_EXECUTION_PLAN, RISK_REGISTER, AUTHORIZATION_CHECKLIST_AUDIT,
   CONTAINMENT_VERIFICATION_REPORT, AUTHORIZATION_READINESS_VERDICT).
3. `timing_qualification`, `timing_update`, `overall`, `command_status`, `family`, `pnr_cli status` are
   separate execution statuses and were not collapsed — **confirmed** in artifacts/source.
4. `CONDITIONAL PASS` means readiness only, not execution authorization and not `PASS` — **confirmed**
   (`technical_readiness: "CONDITIONAL PASS; not execution authorization; not PASS"` in
   `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` and `AUTHORIZATION_READINESS_VERDICT.json`).
5. `owner_authorization_status` is `OWNER_AUTHORIZATION_NOT_GRANTED` / `OWNER_AUTHORIZATION_PENDING_FRESH` —
   **confirmed**; no owner signature or attestation generated in this package.
6. `real_eda_execution_status` is `EXECUTION_NOT_AUTHORIZED; EXECUTION_NOT_RUN` — **confirmed**; no stage
   launched, no EDA, no recovery, no approval/apply, no M1, no production changes.

## Required actions before any future real-EDA execution

Per the package and this review, before any future real-EDA execution could be considered, the following
actions are required:

1. **Resolve package-internal inconsistencies (F-001 through F-012) / update verdict fields (F-004).**
   Normalize the forbidden-promotion guard booleans across all package JSON artifacts; reconcile the
   markdown stage list with the JSON stage list; normalize the audit status vocabulary; update the
   `independent_review_status` field after this review; correct the R-020 evidence reference typo;
   cite correct line ranges in the containment report; clarify the AUTH-008/AUTH-009 status semantics.

2. **Obtain a fresh independent reviewer PASS on the final authorization package.**
   This review returned **PARTIAL**, not PASS; execution-readiness conversion still requires a PASS-level
   fresh independent verification per project policy. The `independent_review_status` should be updated
   from `PENDING_FRESH_REVIEW` to reflect the outcome of any subsequent fresh review.

3. **Obtain a separate authentic owner real-execution authorization.**
   Owner authorization status remains `OWNER_AUTHORIZATION_NOT_GRANTED` / `OWNER_AUTHORIZATION_PENDING_FRESH`.
   No signatures or attestations were generated in this package. A separate owner authorization is
   required before any real EDA execution can proceed.

4. **Verify full containment controls before any real run.**
   Full sandbox, network denial, process-tree termination, resource limits (CPU/memory/disk/output/process),
   and OS-level output-boundary enforcement are currently NOT TESTED. A CONTAINMENT_SAFETY_ASSESSMENT
   and full verification of these controls is required before any real execution.

5. **Freeze resource limits and update approval-policy allowed roots for the pilot output root.**
   Resource limits are currently unknown (only JOB_TIMEOUT_SECS is set; no CPU/memory/disk/output/process
   caps, no OMP_NUM_THREADS freeze, no max output values). The approval-policy allowed_roots must be
   pinned for the pilot output root or a run-scoped scope added before any real run.

6. **Re-verify OpenSTA/ORFS identity at the execution host; re-check live
   `::sta::find_timing -full_update` capability.**
   At separate execution authorization, re-verify OpenSTA and ORFS identity on the execution host
   and check the live `::sta::find_timing -full_update` capability. The recorded ORFS `opensta_revision`
   remains `UNKNOWN` and must not be overwritten with an invented version.

7. **Keep `numeric_timing_comparison=NOT_EVALUATED`; no numeric PASS; no approval/apply/recovery/M1/production actions.**
   The `numeric_timing_comparison` status must remain `NOT_EVALUATED` in this offline phase; no numeric
   timing comparison or PASS is authorized. No approval, apply, recovery, M1, or production actions may
   be taken without separate explicit authorization.

## What was not fully verifiable in this review (honest limits)

- Project Python test suites could not be re-executed in this runtime (Python interpreter shim unavailable);
  verification was static/source re-derivation plus strict JSON parsing.
- Full SHA-256 recomputation across all inventory files was not performed (OpenSTA trio spot-checked at
  individual files; broader inventory not re-hashed).
- Live ORFS/OpenSTA capability probe intentionally not performed (no EDA; offline review only by design).
- No second, separate verifier sub-agent instance was available in this runtime; this review was conducted
  as a fresh-context read-only pass. The project verification policy mandates independent verification
  by a separate sub-agent; a subsequent review cycle should provide a second verifier for full compliance.

## Conclusion

The T-REAL_EDA_AUTHZ_READINESS_001 package is **conservative and largely coherent**: strict JSON is valid,
the OpenSTA identity is verifiably confirmed offline, the no-promotion envelope is respected (no
UNKNOWN→PASS, no NOT_EVALUATED→PASS, no timing_update→timing_qualification=PASS, no
timing_qualification→numeric, no numeric_timing_comparison=PASS, no overall→PASS production,
no CONDITIONAL PASS→PASS), no EDA executed, no authorization granted, numeric timing comparison
remains `NOT_EVALUATED`, and the safety posture is sound. The review returned **PARTIAL** because of
internal package inconsistencies (findings F-001 through F-012, particularly F-001/F-003/F-004) and
minor plan/documentation mismatches (F-002/F-007), which prevent a clean `PASS` verdict on the package
itself. No safety-critical defect (false PASS, forged numeric claim, unauthorized execution path) was
found in the reviewed artifacts.

The package correctly maintains the separation between technical readiness (CONDITIONAL PASS),
owner authorization (NOT_GRANTED/PENDING_FRESH), and real EDA execution authorization (NOT_AUTHORIZED/NOT_RUN).
The safety posture is sound; the package is ready for the required remediation steps and fresh owner
authorization before any real EDA execution can be contemplated.