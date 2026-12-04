# SattvaRoute Repository Integration Plan

## 1. Repository State

**Current branch**: `research/evaluation-m1-plan`
**Target branch**: `main` (origin/main)
**Branch status**: Current branch is ahead of origin/main by 9 commits
**Working tree status**: 219 files changed, numerous untracked files

## 2. Changes Ready for Integration

### A. T-REAL_EDA_AUTHZ_READINESS_001 Package (ELIGIBLE)
- `EXTRATECH/` — 9 documentation files (gap_analysis, test_validation, isolation_analysis, resource_limits_and_process_termination, adversarial_verification, final_summary, package_consistency_verification, resource_limits_specification, allowed_roots_proposal)
- `experiments/REAL_EDA_AUTHZ_READINESS/` — 7 JSON artifacts + CONTAINMENT_VERIFICATION_REVIEW.md
- Governance package at CONDITIONAL PASS verdict; Gate 1 SATISFIED, Gate 2 PENDING_FRESH
- SHA-256 hashes verified consistent across all 7 JSON artifacts
- No EDA execution; no JSON modifications during this session

### B. Documentation & Coordination Changes (ELIGIBLE)
- `docs/` — Comprehensive documentation overhaul including architecture, governance, engineering, security, product docs
- `coordination/` — ACTIVE_WORK.md, TASK_BOARD.md, DOC_OVERHAUL_PLAN.md, TIMING_QUALIFICATION_INTERFACE.md
- `state/` — approval_ledger.jsonl, approval_policy.json
- These are project governance and design documentation

### C. Website Redesign (ELIGIBLE - product UI/UX)
- `website/` — Major redesign with React/Next.js components, architecture diagrams, evidence charts, capability pages
- This is a product-facing redesign, not EDA execution

### D. Evidence & Timing Data (ELIGIBLE - audit artifacts)
- `evidence/` — Timing audits, diagnosis results, verification records, hash files
- These are documented audit artifacts with preserved UNKNOWN/NOT_EVALUATED states

### E. Script & Test Updates (ELIGIBLE - preparation-mode tools)
- `scripts/` — run_baseline_orfs.sh (preparation-mode only, no EDA execution), sattva_approval.py, timing scripts
- `tests/` — Test qualification and verification tests
- These are preparation-mode tools and test frameworks

## 3. Changes Requiring Caution

### A. Experiments Directory (REVIEW NEEDED)
- `experiments/ADAPTER_OFFLINE_VERIFICATION/` — Review for EDA outputs
- `experiments/CONTROLLED_REAL_EDA_PILOT/` — Contains pilot execution data; review required
- `experiments/EVAL-M1/` — Evaluation M1 ground truth; preserve UNKNOWN/NOT_EVALUATED states
- `experiments/PNR-RECOVERY/` — Recovery-related; review for recovery activation
- `experiments/REAL_OUTPUT_COMPAT/` — Real output compatibility; review required
- `experiments/SYNTHETIC_RECOVERY_DEMO/` — Synthetic demo; review required

### B. M1-Related Files (PRESERVE STATES)
- `docs/research/EVALUATION_M1_ENVELOPES_PROPOSED.md` — Preserve as-is
- `docs/research/EVALUATION_M1_INPUT_ALLOWLIST.md` — Preserve as-is
- `docs/research/EVALUATION_M1_PLAN.md` — Preserve as-is
- These must maintain UNKNOWN and NOT_EVALUATED states

## 4. Integration Strategy

### Commit Group 1: T-REAL_EDA_AUTHZ_READINESS_001 Package
- Files: EXTRATECH/ + experiments/REAL_EDA_AUTHZ_READINESS/
- Commit message: "Add T-REAL_EDA_AUTHZ_READINESS_001 containment and authorization package; CONDITIONAL PASS verdict; governance gates: Gate 1 satisfied, Gate 2 pending owner authorization"
- Evidence: SHA-256 hashes of all 7 JSON artifacts

### Commit Group 2: Documentation & Coordination Overhaul
- Files: docs/ + coordination/ + state/
- Commit message: "Documentation and coordination overhaul; architecture, governance, engineering docs; task board and active work tracking"

### Commit Group 3: Website Redesign
- Files: website/
- Commit message: "Website redesign with React/Next.js; architecture diagrams, evidence charts, capability pages"

### Commit Group 4: Evidence & Timing Data
- Files: evidence/
- Commit message: "Evidence and timing data archive; timing audits, diagnosis results, verification records"

### Commit Group 5: Script & Test Updates
- Files: scripts/ + tests/
- Commit message: "Script and test framework updates; preparation-mode runner, approval tooling, timing qualification and verification tests"

## 5. Changes to Handle Selectively

### A. Experiments Directory
Review each subdirectory:
- `experiments/ADAPTER_OFFLINE_VERIFICATION/` — Determine if EDA outputs; if so, exclude or document separately
- `experiments/CONTROLLED_REAL_EDA_PILOT/` — Review for actual EDA execution results; exclude if real execution evidence
- `experiments/EVAL-M1/` — Preserve M1 evaluation states (UNKNOWN/NOT_EVALUATED); do not promote
- `experiments/PNR-RECOVERY/` — Review for recovery activation; exclude recovery artifacts
- `experiments/REAL_OUTPUT_COMPAT/` — Review for real output data; exclude if production collateral
- `experiments/SYNTHETIC_RECOVERY_DEMO/` — Synthetic demo; eligible if purely synthetic

### B. M1 Files
- Keep as-is with UNKNOWN/NOT_EVALUATED states preserved
- Do not promote REJECTED or PASS verdicts without evidence

## 6. PR and Branch Considerations

**Open branches** (local):
- `docs/product-documentation-overhaul`
- `docs/real-run-visual-evidence`
- `engineering/evidence-verdict-qualification`
- `engineering/timing-qualification-adapter`
- `main` — target branch
- `research/evaluation-m1-plan` — current working branch (9 commits ahead of origin/main)

**Remote branches**: origin/main, plus feature branches for docs and engineering

**No open PRs detected** in the current view; all changes are local commits

## 7. Governance Boundary Preservation

✅ Preserved: UNKNOWN and NOT_EVALUATED states across evidence artifacts
✅ Preserved: CONDITIONAL PASS verdict with explicit governance blockers
✅ Preserved: Gate 1 SATISFIED, Gate 2 PENDING_FRESH status
✅ Preserved: No real EDA execution; no owner authorization fabrication
✅ Preserved: No recovery activation; no Evaluation M1 access promotion
✅ Preserved: No PARTIAL→PASS promotion without evidence

## 8. Risk Assessment

**Low risk**: T-REAL_EDA_AUTHZ_READINESS_001 package, documentation, coordination, website redesign
**Medium risk**: Evidence/timing data (must preserve states)
**High risk**: Experiments directory (must review for EDA outputs, real execution results, recovery artifacts)

**Action**: Review experiments/ subdirectories selectively; exclude any containing actual EDA execution results, recovery activation, or production collateral.
