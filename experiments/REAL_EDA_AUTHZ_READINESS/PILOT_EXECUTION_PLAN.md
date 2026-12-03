# Final bounded pilot execution plan — T-REAL-EDA-AUTHZ-READINESS-001

**Preparation only. Not executed. No EDA. No real execution authorization. `numeric_timing_comparison=NOT_EVALUATED`.** Technical readiness verdict `CONDITIONAL PASS`, **not** `PASS`. No `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`; no `timing_update→timing_qualification=PASS`; no `timing_qualification→numeric_timing_comparison=PASS`; no `CONDITIONAL PASS→PASS`; no `numeric_timing_comparison=PASS`.

## Selected design

- `gcd`, `top=gcd`, platform `nangate45`.
- RTL `D:/tools/OpenROAD-flow-scripts/flow/designs/src/gcd/gcd.v`, SDC `constraint.sdc`.
- Genuine upstream ORFS source inventory (`DESIGN_INVENTORY.json`); no external macro; no M1; no production design; no modifications.

## Eleven-stage bounded execution plan (future separately authorized run only)

| Stage | Purpose | Expected outputs | Success criteria | Stop conditions |
|---|---|---|---|---|
| ST-001 | Input validation | design/toolchain inventory entries, preflight inputs | all required artifacts exist; no hash mismatch; no M1/production mixing | missing input, hash mismatch, M1 mixing |
| ST-002 | `check-yosys` | `check-yosys` log, rc=0, Yosys check 0 problems | rc=0, 0 problems, no `UNKNOWN_LIB_CELL` | rc!=0, check problems, unknown cell |
| ST-003 | `check-openroad` | `check-openroad` log, rc=0, version probe | rc=0, executable ok | rc!=0, missing exe |
| ST-004 | `synth` | `1_1_yosys_canonicalize.log`, `1_2_yosys.log`, `1_2_yosys.v`, `1_synth.odb`, `1_synth.sdc`, `1_synth.rpt` | rc=0, `1_2_yosys.v` fresh non-empty, `1_synth.odb` fresh, check 0 problems, no `UNKNOWN_LIB_CELL` | rc!=0, missing/malformed artifacts, unknown cell |
| ST-005 | `floorplan` | `2_floorplan.odb` | rc=0, artifact produced | rc!=0, missing artifact |
| ST-006 | `place` | `3_place.odb` | rc=0, artifact produced | rc!=0, missing artifact |
| ST-007 | `cts` | `4_cts.odb` | rc=0, artifact produced | rc!=0, missing artifact |
| ST-008 | `route` | `5_1_grt.log`, `5_2_route.log`, `5_global_route.rpt`, `5_route_drc.rpt`, `5_route.odb` | rc=0, `DRT-0199` rc=0, final DRC consistent, route completion | rc!=0, `DRT-0199` rc!=0, final DRC contradiction |
| ST-009 | `finish` + read-only timing audit | `6_final.odb/.sdc/.spef/.def/.gds/.v`, `6_finish.rpt`, `clock_period.txt`, `setup`, `hold`, `wns`, `tns`, `worst`, `period`, raw timing output, `timing_audit/v2`, `raw_output`, `raw_output_sha256`, `capability`, `binding` | finish rc=0; exact `::sta::find_timing -full_update` available rc=0 `TIMING_UPDATE`; no unsupported; no `update_timing`; `timing_qualification` NOT evaluated in pilot; `numeric_timing_comparison=NOT_EVALUATED` | finish rc!=0; capability unsupported; timing update not `TIMING_UPDATE`; numeric attempted |
| ST-010 | Evidence verification | `timing_audit` parse result, `timing_qualification` result, `verify_run` result, `diagnosis_agent` result, manifest result, independent hash recompute | strict JSON parse of run/stage/evidence artifacts; no contradiction/duplicate/stale/missing; no PASS from rc alone; no PASS from parser error; no unknown lib cell; `timing_qualification` NOT PASS; `numeric_timing_comparison=NOT_EVALUATED` | malformed JSON; stale/duplicate/missing evidence; contradictory metrics; missing raw hash binding; `timing_qualification=PASS` without full binding |
| ST-011 | Independent result review | fresh independent reviewer report, recomputed SHA-256 of package artifacts, no source mutation during review, no EDA during review | fresh independent read-only reviewer verdict `PASS/FAIL/PARTIAL/UNVERIFIED/BLOCKED/STALE`; milestone verdict `CONDITIONAL PASS` not `PASS`; no `UNKNOWN->PASS` / `NOT_EVALUATED->PASS` / numeric->PASS; no `CONDITIONAL PASS->PASS` | reviewer self-review; source mutation during review; EDA during review; no fresh reviewer for final execution package |

The eleven-stage bounded pilot scope is defined as the nine functional pilot groups: input validation (`ST-001`), synthesis (`ST-004`, gated by tool checks `ST-002` (`check-yosys`) and `ST-003` (`check-openroad`)), floorplanning (`ST-005`), placement (`ST-006`), CTS (`ST-007`), routing (`ST-008`), STA and report extraction (`ST-009`), evidence verification (`ST-010`), independent result review (`ST-011`).

## Recovery and approval boundary

- Real recovery disabled in initial pilot; no `apply`, no `approval`, no `approval_apply`, no `approved_change_reached=PASS`, no `verify_recovery=PASS`.
- No `numeric_timing_comparison=PASS`; no `timing_update→timing_qualification=PASS`; no `timing_qualification→numeric_timing_comparison=PASS`; no `overall→PASS` production.
- Missing metrics remain `UNKNOWN` / `NOT_EVALUATED`, never `PASS`.

## Execution constraints required before any future run

- Maximum run count: 1; no retry without a new authorization; no initial resume; no recovery.
- Required resource limits to be frozen at future authorization: wall time, stage timeout, CPU, memory, disk, output size/files, processes, open files, stdout/stderr, network bytes, threads.
- Timeout/stop conditions as listed in `PILOT_EXECUTION_PLAN.json`.
- Evidence retention requirements as listed in `PILOT_EXECUTION_PLAN.json`.
- Rollback/failure handling and prohibited actions as listed in `PILOT_EXECUTION_PLAN.json`.

## Deliverables in this milestone

- `OPENSTA_IDENTITY_VERIFICATION.json` / `.md` (OpenSTA identity, offline).
- `AUTHORIZATION_CHECKLIST_AUDIT.json`.
- `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`.
- `PILOT_EXECUTION_PLAN.json` / `.md` (this file).
- `CONTAINMENT_VERIFICATION_REPORT.json` / `.md` (to be authored).
- `RISK_REGISTER.json` (to be authored/updated).
- `AUTHORIZATION_READINESS_VERDICT.json` / `.md` (to be authored).
- Independent review report (to be authored by fresh reviewer).

## Current verdict

- Technical readiness: `CONDITIONAL PASS` (authorization package completeness), **not** `PASS`.
- Owner authorization status: `OWNER_AUTHORIZATION_NOT_GRANTED`.
- Real EDA execution status: `EXECUTION_NOT_AUTHORIZED`; execution not run.

**No real EDA has been executed in this milestone.**
