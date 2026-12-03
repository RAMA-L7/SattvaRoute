# T-REAL_EDA_AUTHZ_READINESS_001 — Step 5: Resume the Original Engineering Goal

**CONDITIONAL on governance gates being satisfied.** The following baseline execution plan is documented for when authentic owner authorization, fresh independent reviewer PASS, and all containment gates are satisfied. Currently, these gates are NOT yet met (owner authorization PENDING_FRESH; fresh reviewer PASS PENDING; containment controls NOT TESTED).

## 1. Controlled ORFS GCD Nangate45 Baseline Execution — Conditional Plan

### 1.1 Scope and Design

| Field | Value |
|---|---|
| **Selected design** | `gcd`, `top=gcd`, platform `nangate45` |
| **RTL** | `D:/tools/OpenROAD-flow-scripts/flow/designs/src/gcd/gcd.v` (Verilog-2001; ~250 cells; no external macro; no M1; no production) |
| **SDC** | `D:/tools/OpenROAD-flow-scripts/flow/designs/nangate45/gcd/constraint.sdc` (clk: core_clock; period: 0.25ns; virtual_clock: vclk_core_clock) |
| **ORFS revision** | `25b6429c1644a8682852646bebf19ff164402c76` (read-only; dirty state recorded; no cleanup) |
| **OpenSTA** | Standalone `D:/tools/opensta/bin/sta` (3.1.0; SHA-256 `EA4DD5...`); ORFS `opensta_revision=UNKNOWN` preserved; not retroactive proof |
| **OpenROAD** | `D:/tools/openroad/bin/openroad` (SHA-256 `C1B90E...`; `bazel-nostamp`; embedded STA `f8e13cb...`) |
| **Yosys** | `D:/tools/oss-cad-suite/bin/yosys.exe` (recorded `Yosys 0.33`; `sha 9A1513...`; not invoked in this package) |
| **PDK** | `nangate45`; `FreePDK45`; `NangateOpenCellLibrary_typical.lib`; `NangateOpenCellLibrary.tech.lef`; `setRC.tcl`; `rcx_patterns.rules`; `fastroute.tcl`; `tapcell.tcl`; `cells_adders.v`; `cells_latch.v`; `cells_clkgate.v`; `grid_strategy-M1-M4-M7.tcl`; no macro for `gcd`; no `fakeram` |
| **No external macros** | Confirmed: `no_external_macro: true`; `no_m1: true`; `no_production: true`; `no_modifications: true` |
| **No Evaluation M1** | Confirmed: `no_writes_changes_to_pre_existing_experiments_EVAL-M1`; `m1_executed: false` |

### 1.2 Baseline Execution — At Most One Run

| Requirement | Specification |
|---|---|
| **Maximum run count** | `1`; no retry without a new authorization; no initial resume; no recovery |
| **Automated recovery** | **DISABLED** in initial pilot; keeps raw outputs; no patch/application in baseline |
| **Execution scope** | Nine-stage bounded pilot: input validation → check-yosys → check-openroad → synth → floorplan → place → cts → route → finish/read-only timing audit → evidence verification → independent result review |
| **Tool checks gating** | `ST-002` (`check-yosys`) and `ST-003` (`check-openroad`) gate synthesis/execution |
| **Recovery disabled** | True; `no apply`, `no approval`, `no approval_apply`, `no approved_change_reached=PASS`, `no verify_recovery=PASS` |
| **Raw preservation** | True; all raw tool outputs preserved; no provenance rewriting; no raw replacement |

### 1.3 Evidence Provenance (baseline run)

| Evidence Artifact | Description |
|---|---|
| `run.json` | Run-Level: `run_id`, `run_dir`, `overall_rc`, `first_failed_stage`, `stages`; `engineering_verdict="NOT EVALUATED — report-level review required (D-007)"` |
| `stages.tsv` | Per-stage: `stage`, `rc`, `start`, `end`; first failed stage tracked |
| `jobs.jsonl` | Per-job: `stage`, `phase`, `pid`, `start`, `end`, `rc` |
| `stages.txt` | Human-readable: `stage rc=START_TIME END_TIME` per stage |
| `preflight.txt` | Preflight checks: TSV of required/optional checks with status; `required_fail` count |
| `postflight.txt` | Postflight summary: stage results, work tree files |
| `artifact_sha256.txt` | All produced artifacts fingerprinted with SHA-256 |
| `run.json` engineering_verdict | `NOT EVALUATED — report-level review required (D-007)` — not `PASS`, not `FAIL`, not `UNKNOWN`, not `NOT_EVALUATED` as a timing result |
| `evidence/manifest.json` | Schema, milestone, run_id, attempt_id, source_kind (not synthetic), not M1, not production, gcd, nangate45, ORFS 25b6429..., orfs_revision, opensta_revision=UNKNOWN, tool_invocation, tool_returncode, openroad_yosys_unrelated_genuine_samples (not reuse), UNKNOWN preserve, UNSUPPORTED no force |
| `raw_output` | Raw stdout/stderr from final stage |
| `raw_output_sha256` | SHA-256 of raw output |
| `timing_audit/v2` | Parse results with `SECTION_*`, `AUDIT_STATUS`, `AUDIT_DONE`, `UNKNOWN`, `NOT_EVALUATED` |
| `timing_qualification/v1` | Not evaluated in pilot; `NOT_EVALUATED`; no `PASS` |
| `raw_timing_output` | Exact `::sta::find_timing -full_update` output (available rc=0 TIMING_UPDATE) |
| `capability` + `binding` | Tool capability + binding metadata |
| `orfs_revision` | `25b6429c1644a8682852646bebf19ff164402c76` |
| `opensta_revision` | `UNKNOWN` (recorded; not invented) |
| `Yosys version` | Recorded; no `PASS` from parser |
| `PDK`, `PVT`, `Liberty`, `LEF`, `GDS`, `CDL`, `SDC`, `RC`, `SPEF`, `ODB` | Hash-bound inputs/configs; no `PASS` claims |
| `design_fingerprint` | SHA-256 of design inputs (gcd RTL, SDC, Liberty, LEF, GDS, CDL, RC, PDN, setRC, rcx, config) |
| `input_fingerprint` | SHA-256 of design inputs |
| `manifest` | Structured run metadata; strict JSON |

### 1.4 Independent Verification (baseline run)

| Verification Requirement | Specification |
|---|---|
| **Fresh independent reviewer** | Re-opens actual files + command logs; re-runs no-EDA comparison; recomputes hashes + test counts; no creator trust; no source changes; no EDA during review |
| **Verdict** | `PASS`/`FAIL`/`PARTIAL`/`UNVERIFIED`/`BLOCKED`/`STALE`; milestone verdict `CONDITIONAL PASS` not `PASS`; no `UNKNOWN→PASS` / `NOT_EVALUATED→PASS` / numeric→PASS; no `CONDITIONAL PASS→PASS` |
| **Artifact SHA-256 manifest** | Object mapping artifact path→SHA-256; raw + structured + hash; cross-run isolation; no fabricated results |
| **No numeric timing comparison** | `numeric_timing_comparison` remains `NOT_EVALUATED`; no extraction into timing qualification |
| **Timing metrics preserved** | `wns`, `tns`, `worst_slack_max`, `worst_slack_min`, `clock_period`, `period_min`, `fmax`, `setup violation count`, `hold violation count`, `timing_paths`, `unconstrained`, `unannotated`, `partially_unannotated`; units; `SDC` clock agreement; `SPEF`; `RCX`; `Liberty`; `RC`; no `numeric_timing_comparison=PASS` |
| **`timing_qualification`** | Remains `NOT_EVALUATED` in pilot; not promoted to `PASS`; no `timing_update→timing_qualification=PASS`; no `timing_qualification→numeric` |
| **`numeric_timing_comparison`** | `NOT_EVALUATED`; no `PASS`; no comparison done; metrics reported as raw `UNKNOWN`/`NOT_EVALUATED` if insufficient |

### 1.5 Execution Sequence (baseline, conditional on gates)

| Step | Action | Recovery | Evidence |
|---|---|---|---|
| 1 | Preflight gate (required checks TSV) | Stops if any required check MISSING | `evidence/preflight.txt`, `evidence/preflight.json` |
| 2 | `check-yosys` stage | Stops if `rc!=0` or `UNKNOWN_LIB_CELL` | `stage_check-yosys.log`, raw Yosys stdout/stderr |
| 3 | `check-openroad` stage | Stops if `rc!=0` or executable missing | `stage_check-openroad.log`, raw OpenROAD stdout/stderr |
| 4 | `synth` stage (Yosys) | Stops if `rc!=0`; `1_2_yosys.v` fresh non-empty; `1_synth.odb` fresh; check 0 problems | `stage_synth.log`, raw Yosys stdout/stderr, `1_2_yosys.v`, `1_synth.odb` |
| 5 | `floorplan` stage | Stops if `rc!=0`; `2_floorplan.odb` produced | `stage_floorplan.log`, raw stdout/stderr |
| 6 | `place` stage | Stops if `rc!=0`; `3_place.odb` produced | `stage_place.log`, raw stdout/stderr |
| 7 | `cts` stage | Stops if `rc!=0`; `4_cts.odb` produced | `stage_cts.log`, raw stdout/stderr |
| 8 | `route` stage | Stops if `rc!=0`; `DRT-0199` rc=0; final DRC consistent | `stage_route.log`, `5_route_drc.rpt`, `5_global_route.rpt` |
| 9 | `finish` + read-only timing audit | Stops if `finish rc!=0`; exact `::sta::find_timing -full_update` available rc=0 `TIMING_UPDATE`; no unsupported; no `update_timing`; `timing_qualification` NOT evaluated; `numeric_timing_comparison=NOT_EVALUATED` | `stage_finish.log`, `6_finish.rpt`, raw timing output, `raw_output`, `raw_output_sha256` |
| 10 | Evidence verification | Strict JSON parse; no contradiction/duplicate/stale/missing; no PASS from rc alone; no PASS from parser error; `timing_qualification` NOT PASS; `numeric_timing_comparison=NOT_EVALUATED` | `manifest.json`, `stages.tsv`, `jobs.jsonl`, `artifact_sha256.txt` |
| 11 | Independent result review | Fresh independent reviewer; verdict `PASS`/`FAIL`/`PARTIAL`/`UNVERIFIED`/`BLOCKED`/`STALE`; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`; no `numeric→PASS`; no `CONDITIONAL PASS→PASS` | `INDEPENDENT_REVIEW_T-REAL_EDA_AUTHZ_READINESS_001_FRESH.md` |

### 1.6 Stop Conditions (baseline)

The run stops immediately (no silent PASS) if:
- Preflight failure: any required check MISSING
- Any stage `rc` nonzero: later stages not launched
- Timeout: `timeout --signal=TERM --kill-after=30`; process-tree termination
- Resource unavailable: CPU/memory/disk/output/process/network limit exceeded
- Symlink/junction/path escape: any path component is symlink; `..` in path components
- Source/PDK/tool hash mismatch: any required input hash differs from inventory
- Unexpected M1/production/approval/recovery output: any M1 write, production modification, approval/apply output
- Missing/malformed/stale raw evidence: any required hash missing, JSON malformed, evidence stale/duplicate/missing
- Operator stop: manual intervention; no retry without new authorization
- `numeric_timing_comparison=PASS`: not authorized; run stops
- `timing_update→timing_qualification=PASS`: not authorized
- `timing_qualification→numeric_timing_comparison=PASS`: not authorized
- `overall→PASS` production: not authorized
- `CONDITIONAL PASS→PASS`: not authorized

### 1.7 Resource Limits (baseline, conditional on owner authorization)

| Limit | Value (to be frozen by owner) |
|---|---|
| `max_wall_time_seconds_per_run` | Required positive finite; no default infinity |
| `max_stage_timeout_seconds` | Required positive finite; `SATTVA_JOB_TIMEOUT_SECS`, `timeout --kill-after` |
| `max_total_cpu_seconds` | Required |
| `max_cpu_cores` | Required |
| `max_memory_bytes_per_process` | Required |
| `max_memory_bytes_total` | Required |
| `max_disk_bytes_output` | Required |
| `max_output_bytes_per_file` | Required |
| `max_output_files` | Required |
| `max_processes` | Required |
| `max_open_files` | Required |
| `max_stdout_stderr_bytes` | Required |
| `network_bytes` | `0` (no network in offline package; future run must enforce) |
| `OMP_NUM_THREADS` | Fixed |
| `threads` | Fixed |

### 1.8 Rollback and Failure Handling (baseline)

| Condition | Action |
|---|---|
| **No destructive cleanup** | Never `rm`/`git reset`/`git checkout`/`git clean`/`git stash`; partial outputs + raw + source snapshot preserved |
| **Failure `FAIL`/`UNKNOWN`/`NOT_EVALUATED`** | Not `PASS`; stop + kill process tree + preserve; operator resolution; no implicit retry |
| **No recovery/apply in initial pilot** | True; `no recovery/apply/approval`; failure result retained as-is |
| **Process-tree termination** | `kill -TERM "$active_pid"` + `timeout --kill-after=30`; cancellation evidence in `evidence/cancellation.json` |
| **Postflight preservation** | `postflight.txt`; `artifact_sha256.txt`; all stage logs preserved |

### 1.9 Explicitly Prohibited Actions (baseline)

- No EDA invoked (OpenROAD/Yosys/OpenSTA/ORFS/KLayout beyond permitted stage checks)
- No real recovery; no `apply`/`approval`/`approval_apply`/`approved_change_reached=PASS`/`verify_recovery=PASS`
- No production RTL/netlist/SDC/LEF/Liberty/PVT/flow/benchmark/config changes; no global tool/PDK installation/modification; no network
- No Evaluation M1; no `m1_executed`; no ground truth/scoring/sealing/freeze/owner/signature/attestation/activation; no `CONDITIONAL_GO→PASS`; no `PENDING_OWNER_SIGNATURE` execution
- No fabricated owner signature/attestation; no fake authorization; no `PASS`/`CONDITIONAL PASS` promotion; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`; no `numeric_timing_comparison=PASS`; no `timing_update→timing_qualification=PASS`; no `timing_qualification→numeric`; no `overall→PASS` production; no `CONDITIONAL PASS→PASS`
- No `UNKNOWN_LIB_CELL`, no `PIN_ACCESS`, no `DRT-0073`, no `DRT-0305`, no `MISSING_*` with `PASS`
- No destructive cleanup; no git mutation; no commit/push/PR/merge/tag/publication

## 2. Gates Required Before This Baseline Can Execute

The following gates must be satisfied (by user governance) before this baseline plan can execute:

| Gate | Current Status | Required Action |
|---|---|---|
| **Fresh independent reviewer PASS** on final authorization package | `PENDING` | Independent reviewer must re-inspect package, verify no source changes, recompute SHA-256, check no `PASS`, no `UNKNOWN→PASS`, no `NOT_EVALUATED→PASS`, no numeric, no M1, no production |
| **Separate authentic owner real-execution authorization** | `PENDING_FRESH` | Owner provides `authorization_id`, `owner_identity`, `exact_scope_confirmation`, `signature_or_attestation` through their governance channel |
| **Full containment verification** (sandbox/network/process-tree/resource limits) | `NOT TESTED` | Must pass before any real run |
| **Resource limits freeze and policy allowed_roots update** | `PENDING` | Required before any real run |
| **OpenSTA/ORFS identity re-verification at execution host** | `PENDING` | Live `::sta::find_timing -full_update` capability re-checked; no `UNKNOWN→PASS` |

## 3. Currently — Status Summary

| State | Verdict | Ready to Execute |
|---|---|---|
| **Technical readiness** | `CONDITIONAL PASS` | No — governance gates not met |
| **Owner authorization status** | `OWNER_AUTHORIZATION_PENDING_FRESH` | No — owner action required |
| **Real EDA execution status** | `EXECUTION_NOT_AUTHORIZED; EXECUTION_NOT_RUN` | No — execution prohibited until gates met |

## 4. Next Action

**Wait for user governance to satisfy the five gates listed in Section 2.** Once all gates are satisfied, the baseline execution plan in Section 1 can be enacted under the separately authorized scope. No execution occurs until then.

**The baseline execution plan is documented but conditional.** It must not be enacted until all governance gates are independently verified. Until then, the milestone stands at `PARTIAL` verdict with the authorization package complete but execution not authorized.
