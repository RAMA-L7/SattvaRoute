# DECISIONS — index

| ID | Decision | Date | Status |
|---|---|---|---|
| D-001 | Flow engine = existing ORFS clone (not OpenLane 2) | 2026-11-18 | Active |
| D-002 | Benchmark = ASAP7 + OpenFinRAM real SRAM; FakeRAM kept as fallback | 2026-11-18 | Active |
| D-003 | ORFS canonical path = `D:\tools\OpenROAD-flow-scripts` (user-moved during M0) | 2026-11-18 | Active |
| D-004 | Calibre `v2lvs` fatal→warning patch in OpenFinRAM (SPICE/LVS only; disclosed in reports) | 2026-11-18 | Active |
| D-005 | OpenFinRAM runs on yowasp-yosys 0.71 via per-run PATH shim; system Yosys 0.33 untouched | 2026-11-18 | Active |
| D-006 | WSL memory stays at default 7.6 GiB; revisit only on OOM evidence | 2026-11-18 | Active |
| D-007 | Exit code 0 is never sufficient evidence — baseline success requires report-level verification (Phase D) | 2026-11-18 | Active |
| D-008 | Memory/logging system (this system) is mandatory for every agent/model/session | 2026-11-18 | Active |

Details: D-001..D-006 rationale recorded in `docs/milestone0-environment-audit.md`;
D-007 in Phase D rules; D-008 in `AGENTS.md`.
