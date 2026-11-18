# ACTIVE_WORK — current tasks in progress

> Registered before work begins. Released when the task status is no longer IN_PROGRESS.
> Format: task ID · agent · files (locked) · started · status.

| Task | Agent | Files (locked) | Started | Status |
|---|---|---|---|---|
| T-M1-001 macro inspection + controller benchmark + netlist | orchestrator (as EDA role) | `benchmark/design/sattva_sram/**`, `docs/benchmark/**` | 2026-11-18T18:50:42+05:30 | IN_PROGRESS |

**No other active tasks.** Locks held: see `coordination/LOCKS/`.

## How to register

1. Add a row here with your agent name and the exact files you will touch.
2. Create `coordination/LOCKS/<task-id>.lock` containing: agent, model, ISO timestamp, files.
3. On completion: remove the lock file, set Status=DONE here, update TASK_BOARD.md.
