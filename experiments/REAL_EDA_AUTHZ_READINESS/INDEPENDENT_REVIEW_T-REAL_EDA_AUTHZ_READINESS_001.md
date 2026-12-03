# Independent Read-Only Review — T-REAL_EDA_AUTHZ_READINESS_001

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

### 1. Strict JSON validity (re-derived)
- Parsed, with strict JSON parsing (invalid-escape rejection), the following 25 JSON files:
  the 7 package artifacts in `experiments/REAL_EDA_AUTHZ_READINESS/`, the supporting
  pilot/compat artifacts named in the review scope (`TOOLCHAIN_INVENTORY.json`,
  `DESIGN_INVENTORY.json`, `REAL_EDA_AUTHORIZATION_CHECKLIST.json`, `RISK_REGISTER.json`,
  `READINESS_RESULTS.json`, `PILOT_ACCEPTANCE_CRITERIA.json`,
  `CONTROLLED_REAL_TOOL_EXPERIMENT_PROPOSAL.json`, adapter/compat/parser/inventory/defect/
  format/results JSONs, `config/sattva_manifest.json`, `config/timing_tolerances.json`,
  `state/approval_policy.json`), plus the package verdict/checklist/audit JSONs.
- **Result: all 25 files strictly valid; no invalid `\` escapes (e.g. `\S`, `\o`) found;
  all roots are JSON objects; DESIGN_INVENTORY's `\u2192` arrow escapes are valid.**
- No invalid JSON to report as a defect here (the earlier VR-002/VR-003 strict-JSON failures in
  the T-CONTROLLED_REAL_EDA_PILOT package were corrected and re-checked clean).

### 2. Required fields / forbidden-promotion envelope (re-derived)
- Package artifacts carry (where applicable) `schema`, `milestone`, `offline`, `no_eda`,
  `no_real_execution_authorization`, `numeric_timing_comparison`, verdict-ish fields and
  no-promotion flags. Gaps in uniformity were identified (finding F-001).

### 3. OpenSTA identity (re-derived, offline, read-only source inspection)
- `D:\tools\opensta\include\sta\StaConfig.hh`: `STA_VERSION "3.1.0"`,
  `STA_GIT_SHA1 "7a034b56de14b485ddf8fd97b420a6f37a91c00d"` — **confirmed**.
- `D:\tools\opensta/CMakeLists.txt`: `project(STA VERSION 3.1.0 ...)`, C++20, Release default,
  `CMAKE_EXPORT_COMPILE_COMMANDS ON` — **confirmed**.
- `D:\tools\opensta/build/CMakeCache.txt`: `CMAKE_PROJECT_VERSION=3.1.0`, `CMAKE_BUILD_TYPE=Release`,
  `CMAKE_CXX_COMPILER=/usr/bin/c++`, `CMAKE_CXX_FLAGS_RELEASE=-O3 -DNDEBUG`,
  `CMAKE_INSTALL_PREFIX=/mnt/d/tools/opensta`, `CMAKE_HOME_DIRECTORY=/mnt/d/tools/src/OpenSTA` — **confirmed**.
- `D:/tools/opensta/build/install_manifest.txt`: lists `/mnt/d/tools/opensta/bin/sta`,
  `/mnt/d/tools/opensta/lib/libOpenSTA.a`, `include/sta/...` — **confirmed**.
- `git -C D:/tools/opensta rev-parse HEAD` → `7a034b56de14b485ddf8fd97b420a6f37a91c00d` — **confirmed**.
- SHA-256 recomputed (Get-FileHash): `bin/sta` = `EA4DD5F16ADC60F12703D3BB06DC76DF8E8AD933F4471C35AB1783EBC8D75E43` ✓;
  `build/sta` = `DB391857DA40F8CB67AEED736619A17F90C29AC2F05012D7B5D199F7DC72A962` ✓;
  `build/libOpenSTA.a` = `352D6DBFA1C03EC3E75A7ACF28631E9CE09C505D28C3AA03C1DC089106AA6156` ✓;
  `lib/libOpenSTA.a` = `352D6DBFA1C03EC3E75A7ACF28631E9CE09C505D28C3AA03C1DC089106AA6156` ✓ (build==lib).
- Claimed byte counts / build provenance recorded and consistent; **no invented OpenSTA version
  claims found**; standalone OpenSTA identity **verified offline** (build-only, not runtime proof).
- Recorded ORFS opensta_revision remains `UNKNOWN` (`opensta_recorded_run_revision: "UNKNOWN"`,
  `sattvaroute_binding.opensta_revision: "UNKNOWN"`); not overwritten.

### 4. ORFS / OpenROAD identity cross-check (re-derived, read-only)
- `git -C D:/tools/OpenROAD-flow-scripts rev-parse HEAD` → `25b6429c1644a8682852646bebf19ff164402c76` ✓;
  working tree **dirty** (`M flow/platforms/sky130hd/...`, `?? flow/scripts/global_route.tcl.bak`, `?? sky130A/`)
  → recorded `25b6429-dirty` is consistent.
- `git -C D:/tools/openroad rev-parse HEAD` → `629aa76b94ae420170d18692016a7be9101a53e7` ✓ (source);
  `HEAD:src/sta` → `f8e13cbf12d02a07a2D1EC4A64F3E6985B747EAB` ✓ (embedded STA).
- `D:\tools\OpenROAD-flow-scripts\tools\OpenROAD` and `tools/yosys` are **empty** ✓.
- `Get-FileHash` on `D:/tools/openroad/bin/openroad` → `C1B90E0AF69BC9779CDE8FD1579A92A10738DDEBB9EA16E459F280556C349EE9` ✓.

### 5. Checklist audit (re-derived)
- Source checklist (`experiments/CONTROLLED_REAL_EDA_PILOT/REAL_EDA_AUTHORIZATION_CHECKLIST.json`):
  status `SEPARATE_REAL_EDA_AUTHORIZATION_REQUIRED_NOT_GRANTED`; AUTH-001..AUTH-022 present;
  `explicit: true` for all audited items.
- Audit file maps source statuses to audit statuses; compound/nonstandard audit statuses and
  source-vs-audit divergences found (finding F-003).

### 6. Execution authorization record specification (re-derived)
- `not_filled: true`, `not_executed: true`, `current_authorization: false`,
  `owner_authorization_status: "OWNER_AUTHORIZATION_NOT_GRANTED"`,
  `execution_status: "EXECUTION_NOT_AUTHORIZED"`,
  `technical_readiness: "CONDITIONAL PASS; not execution authorization; not PASS"`,
  `numeric_timing_comparison: "NOT_EVALUATED"`,
  `no_generated_signatures: true`, `no_owner_attestation: true`,
  `current_package.filled_authorization_record/owner_authorization/real_execution_authorization
  ... = false`; states distinct; required fields complete.

### 7. Bounded pilot plan (re-derived)
- JSON defines 11 stages ST-001..ST-011 with `recovery_allowed: false` for all,
  `maximum_run_count.value = 1`, stop conditions, resource-limit requirements, retention and
  prohibition lists. All bounded; no numeric.

### 8. Containment verification report (re-derived)
- Runner-level control line references re-checked against `scripts/run_baseline_orfs.sh`:
  preflight gate (lines ~104-259), approval gate (51-100), stage stop on nonzero rc (339-371),
  job timeout opt-in (63, 344-351), signal trap (331-337), postflight hashing (374-384);
  no destructive cleanup commands found in runner; failure preserves logs/raw. Claims verified.
- Full sandbox / network / process-tree / resource-limit / OS-level output-boundary enforcement:
  **NOT TESTED** (correctly recorded as such).

### 9. Risk register (re-derived)
- `RISK_REGISTER.json`: R-001..R-021 present with status/evidence/mitigation fields;
  `numeric_timing_comparison_not_evaluated: true`, `no_real_pass: true`.

### 10. Verdict cross-check (re-derived)
- `AUTHORIZATION_READINESS_VERDICT.json` / `.md`: verdict `CONDITIONAL PASS`; `technical_readiness_not: "PASS"`;
  owner authorization `OWNER_AUTHORIZATION_NOT_GRANTED`; execution `EXECUTION_NOT_AUTHORIZED` /
  `EXECUTION_NOT_RUN`; `independent_review_status: "PENDING_FRESH_REVIEW"`;
  `numeric_timing_comparison: "NOT_EVALUATED"`; no-forbidden-promotion flags; open items.
- Package artifacts agree that readiness ≠ execution authorization ≠ `PASS`.

### 11. Hygiene (re-derived)
- No EDA run artifacts in `experiments/REAL_EDA_AUTHZ_READINESS/` (only the 7 JSON + 2 MD package
  files; no `AUTHORIZED_RUNS/` run dir created during this milestone).
- `runs/` contains only Nov 27-28 run dirs — **no new run dir created during T-REAL_EDA_AUTHZ_READINESS_001**.
- Working-tree state: modified `PROJECT_STATE.md`, `coordination/*`, `logs/*`, adapter-hardening
  source (`scripts/timing_audit.py`, `timing_qualification.py`, `verify_run.py`, `diagnosis_agent.py`,
  `tests/*`) — consistent with prior offline hardening work; untracked new experiment dirs
  (`experiments/REAL_EDA_AUTHZ_READINESS/`, `REAL_OUTPUT_COMPAT/`, `ADAPTER_OFFLINE_VERIFICATION/`,
  `CONTROLLED_REAL_EDA_PILOT/`, `SYNTHETIC_RECOVERY_DEMO/`, docs/research, coordination lock, PNR-RECOVERY
  `.bak` fixtures). No changes under `state/`, `benchmark/`, production paths.
- No destructive cleanup; no commit/push/PR/merge/tag/publication performed.

## Findings

### F-001 — [Medium] `AUTHORIZATION_READINESS_VERDICT.json` missing two forbidden-promotion guard booleans
- **Issue:** The verdict JSON carries `no_numeric_timing_comparison_pass`, `no_unknown_to_pass`,
  `no_not_evaluated_to_pass`, `no_conditional_pass_to_pass`, but does **not** carry the
  `no_timing_update_to_timing_qualification_pass` and `no_timing_qualification_to_numeric_timing_comparison_pass`
  booleans that sibling artifacts (`AUTHORIZATION_CHECKLIST_AUDIT.json` prohibitions,
  `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`, `PILOT_EXECUTION_PLAN.json`,
  `AUTHORIZATION_READINESS_VERDICT.md`) include.
- **Effect:** The "no forbidden promotion" envelope is not fully uniform across the package JSON
  artifacts; a strict schema consumer could miss two mandatory no-promotion flags.
- **Remediation:** Add the two guard booleans to `AUTHORIZATION_READINESS_VERDICT.json` (and/or
  normalize placement across package artifacts) before final authorization-package freeze.

### F-002 — [Low] Bounded pilot plan: markdown says "nine-stage", JSON defines eleven stages
- **Issue:** `PILOT_EXECUTION_PLAN.md` states the scope is "The nine-stage bounded pilot scope" and
  its table lists ST-001..ST-009, while `PILOT_EXECUTION_PLAN.json` defines ST-001 (input validation),
  ST-002 (check-yosys), ST-003 (check-openroad), ST-004 (synth), ST-005 (floorplan), ST-006 (place),
  ST-007 (cts), ST-008 (route), ST-009 (finish_and_timing), ST-010 (evidence_verification),
  ST-011 (independent_result_review).
- **Effect:** Future execution planning could be based on an inconsistent stage set/count.
- **Remediation:** Reconcile markdown stage list/table with JSON stage list before execution
  authorization.

### F-003 — [Medium] Checklist audit uses compound / divergent status values
- **Issue:** `AUTHORIZATION_CHECKLIST_AUDIT.json` mixes audit classifications with compound statuses
  (e.g., `"SATISFIED_FOR_PREPARATION; REQUIRED_FOR_EXECUTION"`, `"CONDITIONAL_PARTIAL"`,
  `"PARTIALLY_VERIFIED"`, `"BLOCKED_NOT_ENFORCED"`, `"BLOCKED_NOT_TESTED"`) and shows source/audit
  status divergence for AUTH-006 (`source_status: UNVERIFIED` vs `audit_status: CONDITIONAL_PARTIAL`)
  and AUTH-007 (`source_status: UNVERIFIED` vs `audit_status: PARTIALLY_VERIFIED`).
- **Effect:** Status taxonomy should be explicit to keep the audit internally consistent and
  auditable; divergence may be intentional but should be recorded as such.
- **Remediation:** Normalize audit status vocabulary; document source-vs-audit semantics before
  final package freeze.

### F-004 — [Low] Verdict file still marks independent review `PENDING_FRESH_REVIEW` post-review
- **Issue:** `AUTHORIZATION_READINESS_VERDICT.json` → `independent_review_status: "PENDING_FRESH_REVIEW"`,
  whereas this fresh independent review for T-REAL_EDA_AUTHZ_READINESS_001 has now been performed
  (and this report is the fresh-review artifact).
- **Effect:** The final-authorization-package fresh-reviewer gate is internally stale.
- **Remediation:** Orchestrator should update the verdict/status fields after this review; this
  review itself did not mutate state (as required).

### F-005 — [Info] ORFS `git describe` provenance caveat
- **Issue:** Plain `git -C D:/tools/OpenROAD-flow-scripts describe` fails ("No names found"); the
  recorded `orfs_git_describe: "25b6429-dirty"` implies use of a short-SHA/dirty variant. Working-tree
  dirtiness was independently confirmed.
- **Effect:** Non-blocking; dirty state is confirmed; describe mechanism provenance could be recorded.

### F-006 — [Info] Typo in risk register evidence reference
- **Issue:** `RISK_REGISTER.json` R-020 evidence references `"OPENSTA_IDENTITY_VERIFICATION.json"`.
- **Effect:** Cosmetic; could confuse automated evidence checks.
- **Remediation:** Correct typo.

### F-007 — [Low] Containment report line-range citation imprecision
- **Issue:** Containment report cites runner line ranges (e.g., fresh run dir "lines 32-47") while
  `RUNS_ROOT` default is at line 25; cited ranges cover the collision logic but the cited default is
  slightly offset.
- **Effect:** Non-blocking; actual behavior verified by full source read.

## Verdict-specific mandatory statements (verified, no change made)

The following mandatory non-promotion statements were re-checked across the package artifacts and
source and hold:

1. No `UNKNOWN→PASS`, no `NOT_EVALUATED→PASS`, no `timing_update→timing_qualification=PASS`, no
   `timing_qualification→numeric`, no `numeric_timing_comparison=PASS`, no `overall→PASS` production,
   no `CONDITIONAL PASS→PASS` promotion — **confirmed** in package artifacts; this review added none.
2. `numeric_timing_comparison` must remain `NOT_EVALUATED` in this offline phase; no numeric timing
   comparison or PASS — **confirmed** (`NOT_EVALUATED` in all reviewed artifacts).
3. `timing_qualification`, `timing_update`, `overall`, `command_status`, `family`, `pnr_cli status`
   are separate execution statuses and were not collapsed — **confirmed** in artifacts/source.

## Required actions before any future real-EDA execution

Per the package and this review, before any future real-EDA execution could be considered:

1. Resolve package-internal inconsistencies (F-001–F-007) / update verdict fields (F-004).
2. Obtain a **fresh independent reviewer PASS** on the final authorization package (this review
   returned **PARTIAL**, not PASS; execution-readiness conversion still requires a PASS-level fresh
   independent verification per project policy).
3. Obtain a **separate authentic owner real-execution authorization** (owner authorization status
   remains `OWNER_AUTHORIZATION_NOT_GRANTED`).
4. Verify full containment controls (sandbox, network denial, process-tree termination, resource
   limits, output boundary) before any real run (`NOT TESTED` currently).
5. Freeze resource limits and update approval-policy allowed roots for the pilot output root.
6. Re-verify OpenSTA/ORFS identity at the execution host; re-check live
   `::sta::find_timing -full_update` capability.
7. Keep `numeric_timing_comparison=NOT_EVALUATED`; no numeric PASS; no approval/apply/recovery/M1/
   production actions.

## What was not fully verifiable in this review (honest limits)

- Project Python test suites could not be re-executed in this runtime (Python interpreter shim
  unavailable); verification was static/source re-derivation plus strict JSON parsing.
- Full SHA-256 recomputation across all inventory files was not performed (OpenSTA trio spot-checked).
- Live ORFS/OpenSTA capability probe intentionally not performed (no EDA).
- No second, separate verifier sub-agent instance was available in this runtime; this review was
  conducted as a fresh-context read-only pass.

## Conclusion

The T-REAL_EDA_AUTHZ_READINESS_001 package is **conservative and largely coherent**: strict JSON is
valid, the OpenSTA identity is verifiably confirmed offline, the no-promotion envelope is respected,
no EDA executed, no authorization granted, numeric timing comparison remains `NOT_EVALUATED`, and the
safety posture is sound. The review returned **PARTIAL** because of internal package inconsistencies
(finding F-001/F-003/F-004) and minor plan/documentation mismatches (F-002/F-007), which prevent a
clean `PASS` verdict on the package itself. No safety-critical defect (false `PASS`, forged numeric
claim, unauthorized execution path) was found in the reviewed artifacts.
