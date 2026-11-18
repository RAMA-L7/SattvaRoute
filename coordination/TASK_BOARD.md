# TASK_BOARD — all tasks

Status: QUEUED · IN_PROGRESS · BLOCKED · DONE · CANCELLED
Evidence = path to proof (log, report, artifact) — required for DONE.

| ID | Task | Owner | Status | Files | Registered | Evidence / notes |
|---|---|---|---|---|---|---|
| T-M0-001 | Environment audit | orchestrator | DONE | docs/milestone0-environment-audit.md | 2026-11-18 | audit doc |
| T-M0-002 | ORFS location + SYNTH_NETLIST_FILES verification | orchestrator | DONE | docs/milestone0-environment-audit.md | 2026-11-18 | synth_preamble.tcl:17 |
| T-M0-003 | OpenFinRAM build + v2lvs patch + macro generation | orchestrator | DONE | benchmark/design/OpenFinRAM | 2026-11-18 | run EXIT=0; GDS/LEF/LIB verified |
| T-M0-004 | Memory system (AGENTS/PROJECT_STATE/logs/coordination) | orchestrator | DONE | AGENTS.md, PROJECT_STATE.md, logs/*, coordination/* | 2026-11-18T18:50:42+05:30 | this repo |
| T-M1-001 | Phase A: macro inspection, controller RTL, synthesized netlist + provenance | orchestrator (EDA) | IN_PROGRESS | benchmark/design/sattva_sram/**, docs/benchmark/** | 2026-11-18T18:50:42+05:30 | |
| T-M1-002 | Phase B: pinned ORFS config (netlist/LEF/LIB/GDS/SDC/PDN/layers) | EDA | QUEUED | benchmark/design/sattva_sram/config/** | | |
| T-M1-003 | Phase C: baseline run + evidence capture → runs/ | EDA | QUEUED | runs/** | | |
| T-M1-004 | Phase D: independent baseline review (Verification) | Verification | QUEUED | logs/REVIEW_LOG.md entry | | |
| T-M1-005 | Milestone 1 report + PROJECT_STATE handoff | Documentation | QUEUED | logs/REPORT_LOG.md | | |
