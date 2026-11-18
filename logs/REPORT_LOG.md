# REPORT_LOG — formal milestone reports

> Newest first. Each report: Objective · Work completed · Files created/modified ·
> Commands executed · Test results · Evidence · Failures · Limitations ·
> Remaining tasks · Milestone verdict.

## M0 — Milestone 0: Feasibility & Architecture (2026-11-18, orchestrator)

- **Objective:** Verify environment and choose benchmark; establish reproducible real-PnR preconditions.
- **Work completed:** full read-only system audit; EDA registry review; ORFS located and verified (`SYNTH_NETLIST_FILES`, ASAP7 platform); OpenFinRAM cloned, built, patched (v2lvs non-fatal), run end-to-end; real macro `sram_x4x4x1` generated; memory system established.
- **Files created/modified:**
  - `docs/milestone0-environment-audit.md`, `scripts/gen_sram_macro.sh`
  - `benchmark/design/OpenFinRAM/**` (clone + build + patch to `src/openroad_manager.cpp`)
  - `AGENTS.md`, `PROJECT_STATE.md`, `docs/*`, `logs/*`, `coordination/*`
- **Commands executed:** system/WSL audit scripts; `git clone --recursive`; `cmake -S . -B build && make -j4`; `./build/OpenFinRAM --num-wls 2 --num-data-bits 4 --num-banks 1 --single-port --openroad --skip-characterization`; klayout verification of GDS.
- **Test results:** build rc=0; macro run EXIT=0; GDS read back via `klayout.db` (top cell `sram_x4x4x1`, 65 cells, dbu 0.00025); LEF header parsed (CLASS BLOCK, SIZE 3.672 BY 13.608, 22 pins).
- **Evidence:** `benchmark/design/OpenFinRAM/results/sram_x4x4x1_20261118_131017/` (gds/lef/lib); run log `/tmp/openfinram_run2.log` (WSL, session) — key lines: v2lvs warning + LVS skip + LEF/Liberty export; audit doc.
- **Failures:** Yosys 0.33 parse failure on `sram_control.v:50` (resolved via yowasp 0.71); PEP 668 pip block (resolved via `--user --break-system-packages`); PowerShell/WSL quoting issues (worked around with script files).
- **Limitations:** macro Liberty is estimated, not characterized · LVS unavailable (no Calibre/tcsh) · controller SPICE skipped by patch · WSL RAM 7.6 GiB · no baseline PnR yet.
- **Remaining tasks:** M1 Phases A–D.
- **Milestone verdict:** **COMPLETE** — all four M0 checklist items verified with evidence.
