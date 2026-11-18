# PROJECT_STATE.md — Single Current Snapshot

> This is the FIRST file every agent reads. Update it before ending any session.

- **Project name:** SattvaRoute — AI-assisted Physical Design Orchestration and Recovery
- **Current milestone:** Milestone 1 — Baseline Execution
- **Current phase:** Phase A — Benchmark Engineering
- **Current status:** MEMORY SYSTEM ESTABLISHED · M1 kickoff · macro verified, benchmark RTL not yet created
- **Last updated:** 2026-11-18T18:50:42+05:30 (orchestrator, session M1-S001)
- **Current active task:** T-M1-001 — macro inspection + controller benchmark + synthesized netlist
- **Active agents:** orchestrator (this session)

## Completed milestones

- **Milestone 0 — Feasibility & Architecture: COMPLETE (2026-11-18)**
  - Environment audit verified (hardware, WSL, EDA toolchain, registry).
  - ORFS located at `D:\tools\OpenROAD-flow-scripts` (commit `25b6429`) with ASAP7 platform + `SYNTH_NETLIST_FILES` support verified.
  - OpenFinRAM (real SRAM compiler, BSD-3) cloned, built, patched (v2lvs non-fatal), and run end-to-end → EXIT=0.
  - Real macro `sram_x4x4x1` generated and verified: GDS (529 KB, 65 cells) + LEF (CLASS BLOCK, 3.672×13.608 µm, 22 pins) + Liberty (estimated model).
  - Report: `logs/REPORT_LOG.md` (M0) · Audit: `docs/milestone0-environment-audit.md`

## Verified environment (summary)

| Item | State |
|---|---|
| OS / RAM / disk | Win build 26200 · 15.79 GB (WSL 7.6 GiB) · D: ~116 GB free |
| WSL | Ubuntu-24.04.4, WSL2, default distro, running |
| OpenROAD | `/usr/local/bin/openroad`, `bazel-nostamp`, headless, 8 threads |
| ORFS | `D:\tools\OpenROAD-flow-scripts` @ `25b6429` (ASAP7 platform complete) |
| Yosys | 0.33 system (ORFS) · 0.71 yowasp WASM (OpenFinRAM, PATH shim) |
| KLayout | 0.30.13 headless + python bindings (user site) |
| OpenFinRAM | built `build/OpenFinRAM`, v2lvs patch applied, run verified EXIT=0 |
| Python / Node | WSL 3.12.3 / 22.23.4 · Windows —/26.7.0 |
| Missing | Calibre, tcsh (LVS unavailable, non-fatal) · Verilator/Icarus Windows-only |

## Current benchmark

- **Macro:** `sram_x4x4x1` — OpenFinRAM real SRAM, ASAP7, generated 2026-11-18T13:10+05:30(WSL)
  - Views: `benchmark/design/OpenFinRAM/results/sram_x4x4x1_20261118_131017/{sram_x4x4x1.gds,.lef,.lib}`
  - LEF: CLASS BLOCK, SIZE 3.672 × 13.608 µm, 22 pins, SYMMETRY X Y
  - Liberty: **estimated** (skip-characterization) — not silicon-characterized
  - GDS: top cell `sram_x4x4x1`, 65 cells, dbu 0.00025
- **Controller RTL:** NOT YET WRITTEN (T-M1-001)
- **Synthesized netlist:** NOT YET CREATED (T-M1-001)
- Fallback: ORFS FakeRAM `fakeram7_256x32` (LEF+Lib, no GDS) — not in use

## Existing working components

- `scripts/gen_sram_macro.sh` — reproducible macro generation (yosys shim encoded)
- `scripts/` + `benchmark/design/OpenFinRAM/` — full macro flow, verified
- Memory system itself: this file + logs/ + coordination/

## Known blockers

- None active. Watch items: WSL 7.6 GiB RAM on larger designs · ORFS↔OpenROAD version compatibility (untested — first baseline run is the test) · macro Liberty is estimated · LVS unavailable (no Calibre/tcsh).

## Next action

1. Complete T-M1-001: inspect macro views → write controller RTL instantiating `sram_x4x4x1` → synthesize separately → preserve netlist + provenance.
2. T-M1-002: pinned ORFS config (`SYNTH_NETLIST_FILES`, `ADDITIONAL_LEFS/LIB/GDS`, SDC, PDN, layers).
3. T-M1-003: baseline run with evidence capture → T-M1-004: independent Phase D review.

## Important project decisions (index: docs/decisions/DECISIONS.md)

- D-001 Flow engine = existing ORFS clone (not OpenLane 2)
- D-002 Benchmark = ASAP7 + OpenFinRAM real SRAM (not FakeRAM; FakeRAM kept as fallback)
- D-003 ORFS canonical path = `D:\tools\OpenROAD-flow-scripts` (user-moved, policy-compliant)
- D-004 Calibre v2lvs dependency downgraded to warning via documented patch (SPICE feeds LVS only; GDS/LEF generated before that point)
- D-005 OpenFinRAM uses yowasp-yosys 0.71 via per-run PATH shim; system Yosys 0.33 untouched
- D-006 WSL memory left at default 7.6 GiB (revisit only on OOM)
- D-007 Exit code 0 is never sufficient evidence of a successful baseline
