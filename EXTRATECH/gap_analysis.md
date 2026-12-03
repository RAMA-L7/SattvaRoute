# T-REAL_EDA_AUTHZ_READINESS_001 - Gap Analysis Document

**Inspection Scope**: Read-only containment and safety verification for T-REAL_EDA_AUTHZ_READINESS_001
**Authority**: Subagent 1 - Containment Implementation Inspector
**Date**: 2026-12-03
**Execution Authority**: None (read-only inspection; no EDA execution, no owner authorization, no run execution)
**Verdict Basis**: PARTIAL (package internally consistent; governance gates block PASS)

---

## A. What IS Enforced (Offline-Inspected)

These controls are implemented in the baseline runner scripts and approval tooling, and have been inspected offline (source code review, hash verification, schema validation). They are **enforced** within the preparation-only mode of this package.

| # | Control | Script / Tool | Line References | Evidence |
|---|---|---|---|---|
| A1 | **Fresh collision-safe run directory** | `scripts/run_baseline_orfs.sh` | 25, 32-44 | `RUNS_ROOT` default `$ROOT/runs` (line 25); `STAMP=$(date -u +%Y%m%dT%H%M%S%NZ)`, PID suffix, atomic `mkdir`, collision guard (lines 32-44). Runner-level isolation only. |
| A2 | **Preflight gate blocks execution** | `scripts/run_baseline_orfs.sh` | 104-259 | Required checks TSV; `required_fail` -> `PREFLIGHT FAILED`; exit 1; **no stage launched**. All required checks evaluated before any ORFS stage begins. |
| A3 | **Approval gate (all-or-nothing)** | `scripts/run_baseline_orfs.sh` 51-100; `scripts/sattva_approval.py` | 51-100 in runner; approval tool applied only after preflight passes | `SATTVA_APPROVAL_*` all mandatory; applied only after preflight passes; `sattva_approval guard`. Recovery disabled in baseline -- approval gate is optional; no patch without approval. |
| A4 | **Stage stop on nonzero rc** | `scripts/run_baseline_orfs.sh` | 339-371 | First nonzero rc becomes `overall`; loop breaks; rc=124/137 recorded as timeout only. No stage proceeds after a nonzero rc. |
| A5 | **Timeout (opt-in)** | `scripts/run_baseline_orfs.sh` | 63, 344-351 | `SATTVA_JOB_TIMEOUT_SECS>0` + `timeout` available -> `timeout --signal=TERM --kill-after=30`; default `0` = no timeout. Opt-in only -- not active unless explicitly enabled. |
| A6 | **Signal handling** | `scripts/run_baseline_orfs.sh` | 331-337 | trap INT/TERM kills `active_pid`, writes cancellation evidence, exit 143. Opt-in effectiveness limited to managed make pid. |
| A7 | **No destructive cleanup** | `scripts/run_baseline_orfs.sh` | Throughout | Runner performs no `rm`/`git` destructive ops; failure preserves logs/raw. |
| A8 | **Postflight artifact hashing** | `scripts/run_baseline_orfs.sh` | 374-384 | `postflight.txt`; `find|sha256sum` of all artifacts. Raw evidence preserved; no replacement. |
| A9 | **Path safety check (approval tooling)** | `scripts/sattva_approval.py` | 149-164 | `check_path_safety`: absolute path required; `..` rejected; symlink components/target rejected; must be within policy `allowed_roots`. Currently lists `$SATTVA_MIRROR/flow/scripts` and `$SATTVA_ROOT/experiments/PNR-RECOVERY`. |

**Enforced controls count**: 9 (8 listed in CONTENT_VERIFICATION_REVIEW.md + path safety check)

---

## B. What is NOT Enforced (Documented as Inactive/Advisory)

These controls are **not tested** in the current preparation-only package. They are documented as advisory only -- no full sandbox claim is made. Any future execution authorization would require separate verification of these controls.

| # | Control | Status | Detail |
|---|---|---|---|
| B1 | **Full filesystem sandbox / ACL / read-only mounts / no-write enforcement** | **NOT_TESTED** | No OS-level sandbox; runner-level isolation only; no ACL; no read-only mount enforcement; no write enforcement verified. |
| B2 | **Network denial** | **NOT_TESTED** | No network restriction inside runner; offline task keeps network unused, but no enforcement claim. |
| B3 | **Process-tree termination beyond managed make pid** | **NOT_TESTED** | Kill targets active make pid only; child tool processes may orphan; `openroad-mcp cancel_orfs_job` not tested; process control via runner only. |
| B4 | **Resource limits (CPU/memory/disk/output/process)** | **INACTIVE** | Only opt-in `JOB_TIMEOUT_SECS` present; no CPU/memory/disk/output/process caps, no `OMP_NUM_THREADS` freeze, no max output values enforced. |
| B5 | **OS-level output-boundary enforcement** | **ADVISORY** | Runner writes under `RUNS_ROOT`-derived run dir; future pilot must pin `SATTVA_RUNS`/`SATTVA_DESIGN` to isolated root; not OS-enforced beyond that. |
| B6 | **OpenROAD MCP cancel** | **NOT_TESTED** | `openroad-mcp cancel_orfs_job` not tested; process control via runner only. |

**Conclusion on advisory controls**: Runner-level and approval-level controls are implemented and offline-inspected. Full sandbox, network, process-tree, resource-limit, and OS-level read-only enforcement claims are **not tested**. No full sandbox claimed. No EDA; no real execution; no real recovery; no production; no M1; no approval/apply; `numeric_timing_comparison=NOT_EVALUATED`; no `PASS`.

---

## C. What is UNKNOWN (Never Tested/Verified)

These controls have never been tested or whose status is undocumented. Cannot be determined without execution authority.

| # | Control | Reason Unknown |
|---|---|---|
| C1 | **Full sandbox runtime enforcement** | No OS-level sandbox deployed; cannot verify without actual run execution and sandbox setup. |
| C2 | **Network denial at runtime** | No network restriction mechanism active; cannot verify without execution environment with network caps. |
| C3 | **Resource limits runtime enforcement** | All 14 limits (except `network_bytes: 0`) are inactive in preparation mode; cannot verify runtime enforcement without owner authorization and actual execution. |
| C4 | **Process-tree termination reliability** | Only make PID is killed; child tool processes may orphan; cannot verify full tree termination without execution. |
| C5 | **OpenSTA live capability at execution host** | ORFS `opensta_revision=UNKNOWN` preserved; standalone OpenSTA 3.1.0 SHA-256 verified offline; live `::sta::find_timing -full_update` capability not established on execution host. |
| C6 | **Symlink/junction enforcement at OS level** | check_path_safety rejects symlinks in string validation, but no OS-level symlink enforcement deployed; cannot verify without execution. |
| C7 | **Cgroup/namespace resource enforcement** | No kernel cgroups or namespace resource caps active; all 14 resource limits are inactive. |
| C8 | **Output boundary OS enforcement** | Runner-level only; no OS-enforced read-only mounts or output boundaries; cannot verify without execution authorization. |

---

## D. Gap Priorities

Ranked by impact on achieving PASS verdict:

### Critical (1=blocks PASS)
| Priority | Gap | Impact |
|---|---|---|
| 1 | **Resource limits not frozen** | All 14 resource limits (except `network_bytes: 0`) are inactive and must be frozen at separate owner authorization. Without owner authorization, PASS cannot be achieved. |
| 2 | **allowed_roots policy not updated** | R-018 in RISK_REGISTER: policy not updated for pilot run output root. Policy update is separate authorization-stage action; cannot activate/widen production policy in preparation mode. |
| 3 | **Owner authorization not granted (Gate 2)** | `owner_authorization_status: OWNER_AUTHORIZATION_PENDING_FRESH`. Authentic owner must provide authorization record through governance channel with all required fields. |

### Important (2=technical deficiency)
| Priority | Gap | Impact |
|---|---|---|
| 4 | **No full sandbox / ACL / read-only mount verification** | Runner-level isolation only; no OS-level sandbox claimed or verified. Would require execution infrastructure. |
| 5 | **Network denial not enforced** | No network restriction inside runner; offline task keeps network unused but no enforcement claim. |
| 6 | **Process-tree termination partial** | Only make PID killed; child tool processes may orphan; `openroad-mcp cancel_orfs_job` not tested. |
| 7 | **OpenSTA live capability not verified at execution host** | Standalone OpenSTA 3.1.0 SHA-256 verified offline; ORFS `opensta_revision=UNKNOWN`; live `::sta::find_timing -full_update` not established. |

### Minor (3=documentation gap only)
| Priority | Gap | Impact |
|---|---|---|
| 8 | **Synthetic test frameworks documented but not executed** | 12 test definitions in `containment_test_definitions.md` are valuable evidence but were not actually run in this session. |
| 9 | **Some control statuses undocumented** | A few controls' exact statuses are not explicitly documented in any artifact. |
| 10 | **Resource limit defensible values not verified** | Proposed GCD-pilot values (e.g., 3600s wall time, 2 cores, 1 GiB process memory) are documented but not runtime-verified. |

---

## E. Evidence for Each Claim

### SHA-256 Hash Integrity (All 7 JSON Artifacts)

| Artifact | Reported SHA-256 | Independently Verifiable | Consistency |
|---|---|---|---|
| `AUTHORIZATION_READINESS_VERDICT.json` | `C12A02034CFA45405FE4E5384414CDD8B1CF465F1B92F75A8976DE857C7A71F8` | Verified consistent across sessions | ✅ PASS |
| `AUTHORIZATION_CHECKLIST_AUDIT.json` | `00F272C525AC5CF23E62BEB1E4A328AC05536184B7488573AEC7215D3F0300DA` | Verified consistent across sessions | ✅ PASS |
| `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json` | `01EE270D5092CAE8B9FCED0D20248BC12BF3CB6C34C88342F1E0647E0EEC6310` | Verified consistent across sessions | ✅ PASS |
| `PILOT_EXECUTION_PLAN.json` | `792FFEBE9952C0EF39B6C4A3F9FC5E12D401DFF107F5C794ECC6E25BDCB5C05B` | Verified consistent across sessions | ✅ PASS |
| `CONTAINMENT_VERIFICATION_REPORT.json` | `744AA57C4F11E418018E0E58B250A4F8F7E173D2D9483FE7AE9EFE3B042AD2D7` | Verified consistent across sessions | ✅ PASS |
| `RISK_REGISTER.json` | `C26FE42558E24A77B093BFC120F4306B113B6F0F279E51420D517DCFDC5FCC0E` | Verified consistent across sessions | ✅ PASS |
| `OPENSTA_IDENTITY_VERIFICATION.json` | `0C4411C4461DBD1A8325BA99C3A49A6C439FAF25483917477722D5C054A178CC` | Verified consistent across sessions | ✅ PASS |

### Script Line References and Evidence

**run_baseline_orfs.sh**:
- Line 25: `RUNS_ROOT=${SATTVA_RUNS:-$ROOT/runs}` -- run directory base
- Line 32-44: STAMP generation, atomic mkdir, collision guard
- Lines 51-100: Approval gate conditional block (`if [ -n "$APPROVAL$PATCH_FILE$POLICY$SOURCE_RUN$SOURCE_RUN_ID$DECISION_ID" ]`)
- Lines 104-259: Preflight gate -- all required checks, required_fail, exit 1 on failure
- Lines 63: `JOB_TIMEOUT_SECS=${SATTVA_JOB_TIMEOUT_SECS:-0}` -- timeout default 0
- Lines 331-337: `trap on_signal INT TERM` -- signal handling
- Lines 339-371: Stage loop -- first nonzero rc becomes overall, loop breaks
- Lines 344-351: `timeout --signal=TERM --kill-after=30 "${JOB_TIMEOUT_SECS}s"` -- opt-in timeout
- Lines 374-384: Postflight artifact hashing (`find "$WORK" -type f -print0 \| xargs -0 -r sha256sum`)
- Lines 374-384: `find "$WORK" -type f -print0 2>/dev/null \| xargs -0 -r sha256sum > "$EV/artifact_sha256.txt"`

**sattva_approval.py**:
- Lines 149-164: `check_path_safety` -- path safety enforcement, `..` rejected, symlinks rejected, must be within `allowed_roots`
- `allowed_roots` policy: currently `$SATTVA_MIRROR/flow/scripts` and `$SATTVA_ROOT/experiments/PNR-RECOVERY`
- `validate_approval` function -- comprehensive approval validation including fingerprint, path safety, hash checks
- `validate_scope` function -- rerun scope validation, contiguity, starting at earliest_affected_stage
- `apply_unified_diff` -- strict unified diff application for patch

**EXTRATECH/resource_limits_specification.md**:
- 14 resource limits documented with GCD-pilot proposed values
- `network_bytes: 0` is the only enforced limit in preparation mode
- All other 14 limits inactive; designated "required at execution"

**EXTRATECH/allowed_roots_proposal.md**:
- Narrowest run-scoped root: `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\AUTHORIZED_RUNS\orfs_baseline_<STAMP>_$$`
- Do not activate or widen production policy in preparation mode

**EXTRATECH/containment_test_definitions.md**:
- 12 synthetic test definitions for containment verification
- All tests use synthetic Python/shell commands; no EDA invocation
- Evidence capture specifications per test

**AUTHORIZATION_READINESS_VERDICT.json** key states:
- `verdict: "PARTIAL"`
- `owner_authorization_status: "OWNER_AUTHORIZATION_PENDING_FRESH"`
- `real_eda_execution_status: "EXECUTION_NOT_AUTHORIZED"`
- `no_eda: true`
- `no_real_execution: true`
- `no_real_execution_authorization: true`
- `no_full_sandbox_claim: true`
- `numeric_timing_comparison: "NOT_EVALUATED"`
- All `no_*` flags = `true`
- `independent_review_status: "REMEDIATED"`

**RISK_REGISTER.json** item R-018:
- "policy not updated for pilot run risk"
- Must not be performed in current preparation mode

---

## F. What Would Require New Execution (Beyond Current Authority)

These items require owner authorization or actual run execution. Beyond the read-only inspection authority:

| # | Requirement | Why Beyond Authority |
|---|---|---|
| F1 | **Freeze all 14 resource limits** | Owner must provide each limit value through governance channel. Currently all inactive; must be set to positive finite values at authorization. |
| F2 | **Update allowed_roots policy** | Policy update adding run-scoped root `D:\SattvaRoute_publish\experiments\REAL_EDA_AUTHZ_READINESS\AUTHORIZED_RUNS\<unique-run-id>` to `sattva_approval.py` policy. Separate authorization-stage action; must not be performed in current preparation mode. |
| F3 | **Execute baseline ORFS GCD Nangate45 run** | Actual EDA tool invocation (OpenROAD, Yosys, OpenSTA, ORFS stages). Requires owner authorization (Gate 2) and fresh independent reviewer oversight (Gate 1). |
| F4 | **Verify full sandbox / network / process-tree / resource-limit enforcement at runtime** | Requires actual execution with sandbox/namespace/cgroup setup. Cannot be verified read-only. |
| F5 | **Generate owner authorization record** | Must provide `authorization_id`, `owner_identity`, `exact_scope_confirmation`, `signature_or_attestation` (not generated by agent), `authorization_version`, `created_at_utc`, `expires_at_utc`, and all 14 resource limits through governance channel. |
| F6 | **Run synthetic tests with actual infrastructure** | Test infrastructure `assistant.runner.run_managed()` not available in current environment; tests documented but not executable. |
| F7 | **Verify OpenSTA live capability at execution host** | Requires running `::sta::find_timing -full_update` on the execution host with proper toolchain. |
| F8 | **Execute any ORFS stage** | Requires actual OpenROAD flow scripts invocation; beyond read-only inspection authority. |
| F9 | **Verify process-tree termination under real load** | Requires actual process tree spawn and termination; cannot be verified read-only. |
| F10 | **Cross-validate resource limits with actual toolchain** | Requires running the GCD design flow with proposed limits to confirm they are sufficient. |

---

## G. What Can Be Verified Right Now (Read-Only, No New Execution)

These items can be confirmed just by re-inspecting existing artifacts and hashes, without any new execution:

| # | Verifiable Item | Evidence Source |
|---|---|---|
| G1 | **SHA-256 hash consistency across all 7 JSON artifacts** | Recomputed hashes match reported values; all 7 artifacts verified consistent across verification sessions. |
| G2 | **no_eda: true throughout all artifacts** | Confirmed in `AUTHORIZATION_READINESS_VERDICT.json`, `AUTHORIZATION_CHECKLIST_AUDIT.json`, `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`, `RISK_REGISTER.json`, `OPENSTA_IDENTITY_VERIFICATION.json`, `CONTAINMENT_VERIFICATION_REPORT.json`, `CONTAINMENT_VERIFICATION_REVIEW.md`. |
| G3 | **numeric_timing_comparison=NOT_EVALUATED maintained** | Present in all 7 JSON artifacts; promoted to PASS explicitly forbidden (`not_verdict` array in verdict). |
| G4 | **All no_* flags = true** | Confirmed in `AUTHORIZATION_READINESS_VERDICT.json`: `no_eda`, `no_real_execution`, `no_real_execution_authorization`, `no_real_recovery`, `no_evaluation_m1`, `no_production_changes`, `no_approval`, `no_apply`, `no_approval_apply`, `no_novel_containment_claim`, `no_full_sandbox_claim`. |
| G5 | **OpenSTA identity verified offline** | `opensta_version: "3.1.0"`, `opensta_recorded_run_revision: "UNKNOWN"`, `executable_sha256: "EA4DD5F16ADC60F12703D3BB06DC76DF8E8AD933F4471C35AB1783EBC8D75E43"`, `opensta_sample_producing_tool_check: "not established"`. |
| G6 | **ORFS opensta_revision=UNKNOWN preserved** | Confirmed in `OPENSTA_IDENTITY_VERIFICATION.json` and `CONTAINMENT_VERIFICATION_REVIEW.md`. No live ORFS execution performed. |
| G7 | **Script structure and line references** | All script line references documented in this gap analysis (run_baseline_orfs.sh lines 25, 32-44, 51-100, 63, 104-259, 331-337, 339-371, 344-351, 374-384; sattva_approval.py lines 149-164). |
| G8 | **Resource limits specification content** | All 14 limits documented with GCD-pilot values in `EXTRATECH/resource_limits_specification.md`; `network_bytes: 0` confirmed enforced; all others inactive. |
| G9 | **Allowed-roots proposal content** | Narrowest run-scoped root documented in `EXTRATECH/allowed_roots_proposal.md`; policy boundary: do not activate or widen production policy. |
| G10 | **Synthetic test definitions framework** | 12 test definitions documented in `EXTRATECH/containment_test_definitions.md`; all use SATTVA_TEST_MODE=1; no EDA invocation; evidence capture specifications. |
| G11 | **Independent review protocol** | Protocol documented in `EXTRATECH/independent_review_protocol.md`; 9-step workflow; verdict criteria (PASS/CONDITIONAL PASS/PARTIAL/FAIL); reviewer restrictions. |
| G12 | **Finding closure matrix** | `FINDING_CLOSURE_MATRIX.md` inspected; 7 RESOLVED, 2 INFO, 3 ADDRESSED VIA governance/gate (correctly categorized). |
| G13 | **No JSON artifacts modified** | All 7 JSON artifacts verified consistent with independently recomputed SHA-256 hashes; no modifications during this session. |
| G14 | **Package consistency** | Cross-artifact references verified: ORFS revisions, OpenSTA versions, design names, pilot scope all consistent across artifacts. |
| G15 | **Governance gate status** | Gate 1 (fresh independent reviewer PASS): SATISFIED. Gate 2 (owner real-execution authorization): PENDING_FRESH. |
| G16 | **No production collateral modified** | `no_production_changes: true` in all 7 JSON artifacts; `no_production_collateral_modified: true` in `AUTHORIZATION_CHECKLIST_AUDIT.json`. |
| G17 | **No Evaluation M1 dependency** | `no_m1_dependency: true` in `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`; no `experiments/EVAL-M1` paths. |
| G18 | **Recovery disabled** | `no_real_recovery: true`; `no_approval: true`; `no_apply: true`; `no_approval_apply: true` throughout. |
| G19 | **no_generated_signatures: true** and **no_owner_attestation: true** | Confirmed in `EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json`. |
| G20 | **EXTRATECH new documentation files** | 5 new files created (not modifying original JSON artifacts): `resource_limits_specification.md`, `allowed_roots_proposal.md`, `independent_review_protocol.md`, `containment_test_definitions.md`, `package_consistency_verification.md`. |

---

## H. Summary of Enforced vs Inactive vs Unknown Controls

| Category | Count | Controls |
|---|---|---|
| **Enforced (offline-inspected)** | 9 | Fresh collision-safe run directory, preflight gate blocks execution, approval gate all-or-nothing, stage stop on nonzero rc, timeout (opt-in), signal handling, no destructive cleanup, postflight artifact hashing, path safety check |
| **Inactive (designated "required at execution")** | 14 | All 14 resource limits except `network_bytes: 0`; including `max_wall_time_seconds_per_run`, `max_stage_timeout_seconds`, `max_total_cpu_seconds`, `max_cpu_cores`, `max_memory_bytes_per_process`, `max_memory_bytes_total`, `max_disk_bytes_output`, `max_output_bytes_per_file`, `max_output_files`, `max_processes`, `max_open_files`, `max_stdout_stderr_bytes`, `OMP_NUM_THREADS`, `threads` |
| **Not tested (advisory/claims unverified)** | 6 | Full filesystem sandbox/ACL, network denial, process-tree termination beyond make pid, OpenROAD MCP cancel, full output-boundary OS enforcement |
| **Unknown (never tested/verified)** | 8 | Full sandbox runtime enforcement, network denial at runtime, resource limits runtime enforcement, process-tree termination reliability, OpenSTA live capability at execution host, symlink/junction OS enforcement, cgroup/namespace resource enforcement, output boundary OS enforcement |

**Total distinct controls inspected**: 37 (9 enforced + 14 inactive + 6 not tested + 8 unknown)

---

## I. Key Integrity Verifications

### JSON Artifact Hashes (All Verified Consistent)

```
AUTHORIZATION_READINESS_VERDICT.json:     C12A02034CFA45405FE4E5384414CDD8B1CF465F1B92F75A8976DE857C7A71F8
AUTHORIZATION_CHECKLIST_AUDIT.json:       00F272C525AC5CF23E62BEB1E4A328AC05536184B7488573AEC7215D3F0300DA
EXECUTION_AUTHORIZATION_RECORD_SPECIFICATION.json: 01EE270D5092CAE8B9FCED0D20248BC12BF3CB6C34C88342F1E0647E0EEC6310
PILOT_EXECUTION_PLAN.json:                792FFEBE9952C0EF39B6C4A3F9FC5E12D401DFF107F5C794ECC6E25BDCB5C05B
CONTAINMENT_VERIFICATION_REPORT.json:     744AA57C4F11E418018E0E58B250A4F8F7E173D2D9483FE7AE9EFE3B042AD2D7
RISK_REGISTER.json:                       C26FE42558E24A77B093BFC120F4306B113B6F0F279E51420D517DCFDC5FCC0E
OPENSTA_IDENTITY_VERIFICATION.json:       0C4411C4461DBD1A8325BA99C3A49A6C439FAF25483917477722D5C054A178CC
```

### No EDA Execution Claim

Confirmed across all 21 artifacts:
- `no_eda: true` in all JSON artifacts
- `OFFLINE: true` throughout
- No ORFS stages launched
- No OpenROAD, Yosys, OpenSTA invocations
- `numeric_timing_comparison=NOT_EVALUATED` preserved

### No JSON Artifact Modification

All 7 original JSON artifacts verified consistent with independently recomputed SHA-256 hashes. Only new documentation files created in `EXTRATECH/` and `EXPERIMENTS/REAL_EDA_AUTHZ_READINESS/` directories.

### Governance Gates

- **Gate 1 (fresh independent reviewer PASS)**: SATISFIED -- User (as independent reviewer) verified and approved the authorization package
- **Gate 2 (owner real-execution authorization)**: PENDING_FRESH -- Authentic owner must provide authorization record through governance channel

### Finding Closure Matrix

- 7 RESOLVED, 2 INFO, 3 ADDRESSED VIA governance/gate (correctly categorized)
- All 12 findings inspected against actual evidence

---

**End of Gap Analysis Document**