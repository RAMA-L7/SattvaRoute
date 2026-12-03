# Containment and safety verification — T-REAL-EDA-AUTHZ-READINESS-001

**Offline partial verification. No EDA. No real execution. No real recovery. No production change. No M1. No approval/apply. `numeric_timing_comparison=NOT_EVALUATED`.** No `PASS`; no `UNKNOWN→PASS`; no `NOT_EVALUATED→PASS`; no `CONDITIONAL PASS→PASS`; no `numeric_timing_comparison=PASS`.

## Controls revalidated from source (offline inspection)

- **Fresh collision-safe run directory:** `scripts/run_baseline_orfs.sh` lines 25, 32-44 — `RUNS_ROOT` default `$ROOT/runs` (line 25); `STAMP=$(date -u ...)`, PID suffix, atomic `mkdir`, collision guard (lines 32-44). Runner-level isolation only; future pilot must pin `SATTVA_RUNS`/`SATTVA_DESIGN` to the isolated root.
- **Preflight gate blocks execution:** lines 104-259 — required checks TSV; `required_fail` -> `PREFLIGHT FAILED`; exit 1; **no stage launched**. Enforced.
- **Approval gate:** lines 51-100 — optional `SATTVA_APPROVAL*`; all-or-nothing mandatory; applied only after preflight; `sattva_approval guard`. Recovery disabled in baseline.
- **Stage stop on nonzero rc:** lines 339-371 — first nonzero rc becomes `overall`, loop breaks; rc=124/137 recorded as timeout only.
- **Timeout:** lines 63, 344-351 — `SATTVA_JOB_TIMEOUT_SECS>0` + `timeout` present -> `timeout --signal=TERM --kill-after=30`; default `0` = no timeout. Opt-in only.
- **Signal handling:** lines 331-337 — trap INT/TERM kills `active_pid`, writes cancellation evidence, exit 143. Opt-in effectiveness limited to managed make pid.
- **No destructive cleanup:** runner performs no `rm`/git destructive ops; failure preserves logs/raw.
- **Postflight artifact hashing:** lines 374-384.

## Controls enforced in approval tooling

- `scripts/sattva_approval.py` `check_path_safety` (lines 149-164): absolute path required, `..` rejected, symlink components/target rejected, must be within policy `allowed_roots`. Policy currently lists `$SATTVA_MIRROR/flow/scripts` and `$SATTVA_ROOT/experiments/PNR-RECOVERY`; a future pilot output root under `experiments/CONTROLLED_REAL_EDA_PILOT/RUNS/<run-id>` is outside the current policy roots and would require a policy/scope update at a later stage.

## Not tested / advisory (no full sandbox claim)

- Full filesystem sandbox / ACL / read-only mounts / no-write enforcement — NOT TESTED.
- Network denial — NOT TESTED (offline task keeps network unused; no enforcement claim).
- Process-tree termination beyond managed make pid / orphan prevention / `openroad-mcp cancel` — NOT TESTED.
- Resource limits (CPU/memory/disk/output/process/open-files/stdout/stderr/network/threads/OMP) — NOT TESTED; only opt-in job timeout present.
- OS-level output-boundary enforcement — ADVISORY.

## Conclusion

Offline containment revalidation: **partial**. Runner-level and approval-level controls are implemented and offline-inspected; full sandbox, network, process-tree, resource-limit, and OS-level read-only enforcement claims are **not tested**. No full sandbox claim. No EDA; no real execution; no real recovery; no production; no M1; no approval/apply; `numeric_timing_comparison=NOT_EVALUATED`; no `PASS`.
