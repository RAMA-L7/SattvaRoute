# REVIEW_LOG — engineering review history

> What was inspected · problems · risks · decisions · validation · reviewer conclusion · follow-up.
> Newest entry first.

## R-001 — Milestone 0 environment & toolchain review (2026-11-18, orchestrator)

- **Inspected:** Windows/WSL/hardware; `D:\tools\EDA_TOOL_REGISTRY.md`; ORFS clone; ASAP7 platform; OpenFinRAM source (flow order, Calibre touchpoints, Yosys requirements).
- **Findings:**
  - WSL sees only 7.6 GiB (default 50% cap, no `.wslconfig`) — risk for large designs, accepted for small benchmark (D-006).
  - ORFS `SYNTH_NETLIST_FILES` confirmed in clone (`flow/scripts/synth_preamble.tcl:17-25`).
  - ASAP7 platform in clone is complete for PnR but fakeram macros have **no GDS** (abstract-only) — acceptable fallback, not primary benchmark.
  - OpenFinRAM hard-fails on missing Calibre `v2lvs` at `openroad_manager.cpp:159`, **after** GDS (line 128) and **before** nothing else critical; LVS already non-fatal in `main.cpp:127`.
  - OpenFinRAM `sram_control.v:50` needs Yosys ≥0.55 (multi-dim packed array ports); system Yosys 0.33 fails with parse error at `sram_control.v:50`.
- **Decisions:** D-003 (ORFS path), D-004 (v2lvs patch), D-005 (yowasp shim), D-006 (WSL RAM).
- **Validation:** OpenFinRAM full run EXIT=0; GDS top cell `sram_x4x4x1` (65 cells, dbu 0.00025); LEF CLASS BLOCK 3.672×13.608 µm, 22 pins; Liberty present (estimated).
- **Conclusion:** Environment is sufficient for Milestone 1 baseline. Macro flow is reproducible via `scripts/gen_sram_macro.sh`.
- **Follow-up:** (1) controller RTL + netlist provenance; (2) first ORFS run may expose OpenROAD-version or PDN incompatibilities — treat as evidence, not failure; (3) macro Liberty is estimated — document as limitation.

## R-002 — OpenFinRAM v2lvs patch review (2026-11-18, orchestrator)

- **Inspected:** `src/openroad_manager.cpp:159-166` patch (fatal→warning).
- **Problem addressed:** commercial Calibre absent; SPICE output feeds LVS only.
- **Risk:** controller SPICE for LVS is silently absent — mitigated: LOGW emitted at run time (log line 48-49 of run) and LVS itself reports non-fatal skip; signoff LVS out of scope for M1.
- **Conclusion:** Acceptable for Milestone 1. Must be disclosed in every baseline report (see REPORT_LOG limitations).
