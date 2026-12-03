# SattvaRoute Website — Compact Project State

Source repo: `https://github.com/RAMA-L7/SattvaRoute` · Live: `https://rama-l7.github.io/SattvaRoute/`
Branches: `main` (repo root + `website/` + `.github/workflows/deploy-website.yml`), `feat/website` (website subtree)
Local preview: `npm run preview` (`http://127.0.0.1:4179` with `--port 4179`) or `npm run dev` inside `d:\antigravity\SattvaRoute\website`
Static dist build: `node node_modules\typescript\bin\tsc -b && node node_modules\vite\bin\vite.js build` (`website/dist/`)

## Architecture & File Map
- `src/App.tsx` — `HashRouter` routes (`/#/`, `/#/pipeline`, `/#/evidence`, `/#/capabilities`, `/#/docs`) + light (`Printer's Proof Emerald`) / dark (`Lab Obsidian Mint`) theme persistence.
- `src/data/designGeometry.ts` & `src/data/nangateRealDef.json` — Lazy-loaded physical geometry parsed from `6_final.def` + Nangate45 Tech/Macro LEF (`1,273` components, `105` West-edge `metal5` I/O pins, `105` `fakeram45_64x32` macro pins, `209` signal nets / `1,658` routed wire segments across `metal2`–`metal10`, `96` PDN segments).
- `src/data/sattvaData.ts` — Verified repo constants: `DIE_SCENARIOS` (5), `PIPELINE_STAGES` (6), `VERIFICATION_CASES` (2), `RAW_LOG_EXCERPTS` (3), `CAPABILITY_MATRIX` (14), `HARD_LIMITATIONS` (6), `ORFS_PATCHES` (2).
- `src/components/DieVisualizer3D.tsx` — Interactive Three.js WebGL viewport with OrbitControls, layer toggles, Z-stack expansion (`1×`/`3×`), camera presets, raycast hover telemetry, and collapsible pin/metal inspector.
- `src/components/ArchitectureDiagram.tsx` — Interactive theme-aware SVG block topology (`01` Runner → `02` ORFS → `03` Diagnosis → `04` Human Gate → `05` Verifier, plus isolated read-only `AI` Advisory channel).
- `src/components/EvidenceCharts.tsx` — SVG `DRT-0199` violation convergence chart, OpenSTA `1.0 ns` slack/SPEF bars, and `6_final.def` metal segment distribution chart.
- `src/components/PipelineWorkbench.tsx` — Interactive 6-stage diagnosis/approval walkthrough with SHA-256 tamper simulation synced to `DieVisualizer3D`.
- `src/components/magicui/{BorderBeam,BlurFade,DotPattern,MagicCard,NumberTicker}.tsx` — Local animated UI components.
- `src/pages/{OverviewPage,PipelineLabPage,EvidenceLedgerPage,CapabilitiesPage,DocsQuickstartPage}.tsx` — 5 application views with collapsible raw tables/excerpts and smooth crossfading bespoke domain visuals (`public/images/{hero-silicon-die,wafer-interconnect-stack,metrology-recovery-lab}.jpg`).

## Verified Engineering Numbers (Do Not Drift)
- **Tests (documented offline scope)**: `195` test methods defined, `100/100` targeted qualification PASS; full offline suite reports `4` failures + `25` errors due to missing external ORFS/OpenROAD/KLayout fixtures.
- **Control benchmark (`nangate_macro_control`)**: Nangate45 + `fakeram45_64x32` (`20.14 × 61.60 µm` macro on `100 × 100 µm` die, `96 × 96 µm` core), pinned ORFS `25b6429c` + 2 local patches, `1.0 ns` SDC (`1.1 V, 25 °C`).
- **2026-11-28 Qualification (`tq_recovery_comparison.json`)**: `PASS` via OpenSTA `::sta::find_timing -full_update`; `AP-TQ-LEF-001` (`after_sha256=5bd7240b14f1a8b8`), `6/6` stages `rc=0`, `DRT-0199` `[159, 37, 32, 6, 6, 0] -> 0`, `DRC=0`, `+0.64 ns` worst slack (`0.36 ns` min period, `2760.00 MHz` Fmax, `WNS=0.0`, `TNS=0.0`), `209/209` RCX nets (`199,831 B` SPEF), `8/8` verdict checks `PASS`. Earlier `clean_1ns_recovery.json` refusal (`FAIL` on `UNKNOWN` baseline) preserved intact.
- **Boundaries / Non-goals**: ASAP7 `DRT-0073` (`u_sram/clk`) remains unresolved & excluded; live AI call `T1-LIVE-R2` scored `REJECTED`; no live-AI recovery, MCMM, IR-drop, EM, antenna, functional signoff, or foundry DRC/LVS claimed.
