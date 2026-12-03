export type VerdictStatus =
  | 'PASS'
  | 'FAIL'
  | 'UNKNOWN'
  | 'BLOCKED'
  | 'NOT_EVALUATED'
  | 'PENDING_HUMAN'
  | 'REJECTED';

export type CapabilityStatus =
  | 'VALIDATED'
  | 'PARTIALLY IMPLEMENTED'
  | 'PLANNED'
  | 'NOT IMPLEMENTED';

export type DieScenarioId =
  | 'baseline'
  | 'missing_lef'
  | 'drt_0305'
  | 'drt_0073'
  | 'recovered';

export interface DieScenario {
  id: DieScenarioId;
  label: string;
  tag: string;
  benchmark: string;
  status: VerdictStatus;
  summary: string;
  coordinates: string;
  telemetry: { label: string; value: string }[];
}

export const REPO_META = {
  name: 'SattvaRoute',
  tagline: 'Evidence-driven physical-design diagnosis and controlled recovery for VLSI implementation workflows.',
  repoUrl: 'https://github.com/RAMA-L7/SattvaRoute',
  license: 'MIT (original code & docs)',
  version: '0.1.0',
  manifestId: 'SATTVA-MANIFEST-002',
  orfsCommit: '25b6429c1644a8682852646bebf19ff164402c76',
  orfsShort: '25b6429c',
  benchmarkProfile: 'nangate_macro_control',
  benchmarkPlatform: 'Nangate45 + fakeram45_64x32',
  dieAreaUm: '100 × 100 µm',
  coreAreaUm: '96 × 96 µm (2..98)',
  macroSizeUm: '20.14 × 61.60 µm',
  clockTarget: '1.0 ns (constraint_1ns.sdc)',
  testSummary: '195 test methods defined · 100/100 targeted qualification PASS · 4 failures + 25 errors in full offline suite from missing external EDA fixtures',
};

export const PHILOSOPHY_PILLARS = [
  {
    code: '01',
    title: 'Evidence before conclusions',
    detail: 'Exit code 0 is never treated as engineering pass. Every claim binds to SHA-256 digests, fresh reports, and raw tool logs.',
  },
  {
    code: '02',
    title: 'Missing evidence stays missing',
    detail: 'Fail-closed status vocabulary: PASS, FAIL, BLOCKED, UNKNOWN, INCONCLUSIVE, NOT RUN, NOT EVALUATED. Unknown checks never convert to PASS.',
  },
  {
    code: '03',
    title: 'Explicit human approval gate',
    detail: 'AI never edits production designs or drives PnR directly. Changes require review of an exact diff, target file hash, and contiguous rerun scope.',
  },
  {
    code: '04',
    title: 'Isolated recovery & independent check',
    detail: 'Original runs remain immutable. Recovery executes in an isolated attempt directory and is audited against a verified baseline fingerprint.',
  },
];

export const DIE_SCENARIOS: DieScenario[] = [
  {
    id: 'baseline',
    label: '1 ns Qualified Baseline',
    tag: 'tq_baseline',
    benchmark: 'Nangate45 · nangate_macro_control',
    status: 'PASS',
    summary: 'Clean 8-stage ORFS execution under pinned revision 25b6429c with timing_qualification/v1 via OpenSTA ::sta::find_timing -full_update.',
    coordinates: 'DIE (0, 0) → (100, 100) µm · MACRO 20.14 × 61.60 µm',
    telemetry: [
      { label: 'Run ID', value: 'tq_baseline_..._335' },
      { label: 'DRT-0199', value: '[159, 37, 32, 6, 6, 0] · DRC=0' },
      { label: 'Worst Slack', value: '+0.64 ns (Fmax 2760.00 MHz)' },
      { label: 'Extraction', value: '209 nets · 199,831 B SPEF · 0 unannotated' },
    ],
  },
  {
    id: 'missing_lef',
    label: 'Missing Macro LEF Fault',
    tag: 'tq_failure',
    benchmark: 'Nangate45 · isolated regression',
    status: 'FAIL',
    summary: 'ADDITIONAL_LEFS points to missing_fakeram45_64x32.lef. Synth aborts at rc=2; downstream floorplan, place, CTS, route, and finish remain unbuilt.',
    coordinates: 'BLOCKED AT STAGE 1 (synth) · NO MACRO ABSTRACT',
    telemetry: [
      { label: 'Run ID', value: 'tq_failure_..._334' },
      { label: 'Failure Family', value: 'MISSING_MACRO_LEF (rc=2)' },
      { label: 'Timing / Route', value: 'UNKNOWN (6_finish.rpt missing)' },
      { label: 'Extraction', value: 'FAIL (6_final.spef missing)' },
    ],
  },
  {
    id: 'recovered',
    label: 'Approved Isolated Recovery',
    tag: 'tq_recovery',
    benchmark: 'Nangate45 · AP-TQ-LEF-001',
    status: 'PASS',
    summary: 'Human-approved exact diff restores pinned fakeram45_64x32.lef. Isolated 6-stage rerun clears marker and matches baseline within frozen tolerances.',
    coordinates: 'RESTORED MACRO LEF · 6/6 STAGES RC=0',
    telemetry: [
      { label: 'Approval ID', value: 'AP-TQ-LEF-001 (5bd7240b)' },
      { label: 'DRT-0199', value: '[159, 37, 32, 6, 6, 0] · DRC=0' },
      { label: 'Worst Slack', value: '+0.64 ns · WNS=0.0 · TNS=0.0' },
      { label: 'Verdict', value: 'PASS (tq_recovery_comparison)' },
    ],
  },
  {
    id: 'drt_0305',
    label: 'Historical DRT-0305 Tie Net',
    tag: 'asap7 · D-014 fixed',
    benchmark: 'ASAP7 · sattva_sram (historical)',
    status: 'FAIL',
    summary: 'OpenROAD VerilogReader created logical constant-zero net zero_ typed GROUND without SPECIAL flag. TritonRoute io.cpp:1040 rejected it at pin_access.',
    coordinates: 'NET zero_ (GROUND, !isSpecial) → D-014 $net setSpecial',
    telemetry: [
      { label: 'Baseline Run', value: 'baseline_20261118T152845Z' },
      { label: 'Error Code', value: '[ERROR DRT-0305] at stage_route' },
      { label: 'D-014 Fix', value: 'snets 2 → 3 · DRT-0305 = 0' },
      { label: 'Artifact Status', value: 'Immutable historical evidence' },
    ],
  },
  {
    id: 'drt_0073',
    label: 'Unresolved DRT-0073 Pin Access',
    tag: 'asap7 · open blocker',
    benchmark: 'ASAP7 · sram_x4x4x1 (inactive)',
    status: 'BLOCKED',
    summary: 'After D-014 cleared DRT-0305, TritonRoute FlexPA reported zero access points on macro u_sram/clk alongside DRT-0419 off-track D/Q pin warnings.',
    coordinates: 'MACRO u_sram (3.672 × 13.608 µm) · PIN u_sram/clk',
    telemetry: [
      { label: 'Run ID', value: 'd014_20261118T171712Z' },
      { label: 'Blocker', value: '[ERROR DRT-0073] u_sram/clk' },
      { label: 'Warnings', value: '8× DRT-0419 D[0:3], Q[0:3]' },
      { label: 'Disposition', value: 'Unresolved, excluded' },
    ],
  },
];

export interface PipelineStage {
  step: number;
  key: string;
  name: string;
  actor: string;
  artifact: string;
  status: VerdictStatus;
  shortLine: string;
  summary: string;
  details: string[];
  payloadLabel: string;
  payload: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: 1,
    key: 'failed_run',
    name: 'Isolated Failed Run',
    actor: 'scripts/run_baseline_orfs.sh',
    artifact: 'runs/orfs_baseline_tq_failure_..._334/',
    status: 'FAIL',
    shortLine: 'Runner isolates the failing attempt (rc=2 at synth) while keeping original baselines intact.',
    summary: 'Runner captures collision-safe UTC run ID, preflight fingerprint, per-stage return codes, and verbatim logs without touching original baseline runs.',
    details: [
      'overall_rc = 2 at first_failed_stage = synth',
      'Missing 10 endpoint artifacts (5_route.odb through 6_final.spef)',
      'Downstream routing, timing, and extraction fail closed as UNKNOWN/FAIL',
    ],
    payloadLabel: 'stage_synth.log (L18)',
    payload: `make: *** No rule to make target '/mnt/d/SattvaRoute/tools/OpenROAD-flow-scripts/flow/platforms/nangate45/lef/missing_fakeram45_64x32.lef', needed by '/mnt/d/SattvaRoute_publish/runs/orfs_baseline_tq_failure_20261127T184000106056205Z_334/work/results/nangate45/nangate_macro_control/base/1_synth.odb'.  Stop.`,
  },
  {
    step: 2,
    key: 'evidence_capture',
    name: 'Manifest & Preflight Binding',
    actor: 'scripts/manifest.py (SATTVA-MANIFEST-002)',
    artifact: 'evidence/run.json · stages.tsv · preflight.json',
    status: 'PASS',
    shortLine: 'Binds ORFS commit 25b6429c, two patches, and platform LEF/LIB SHA-256 digests.',
    summary: 'Profile-scoped dependency fingerprinting binds ORFS commit 25b6429c, two local patches, platform LEF/LIB SHA-256 digests, and tool binary hashes.',
    details: [
      'Target fingerprint: 855fd01e86f6f9592ce86f10b8f1d5b1e2fd2be7cc24c5d9bdb26c035bb9b3a4',
      'Pinned fakeram45_64x32.lef sha256: 7b7ee9ce7519684b4430b407d333ab23621fc725b9615480121ecf8c32e35ee3',
      'Inactive profiles (riscv32i_sattva, sattva_sram) isolated and not conflated',
    ],
    payloadLabel: 'tq_failure_diagnosis.json (evidence_refs)',
    payload: `{
  "run_dir": "runs/orfs_baseline_tq_failure_20261127T184000106056205Z_334",
  "failed_stage": "synth",
  "failed_rc": "2",
  "evidence_refs": [
    "runs/.../evidence/stages.tsv",
    "runs/.../evidence/run.json",
    "stage_synth.log"
  ]
}`,
  },
  {
    step: 3,
    key: 'root_cause',
    name: 'Deterministic Diagnosis',
    actor: 'scripts/diagnosis_agent.py',
    artifact: 'evidence/diagnosis/tq_failure_diagnosis.json',
    status: 'PASS',
    shortLine: 'Classifies MISSING_MACRO_LEF with exact log refs; optional AI advisory stays off.',
    summary: 'Deterministic parser classifies the fault into bounded family MISSING_MACRO_LEF and binds exact log line evidence. Optional AI advisory remains disabled when SATTVA_MODEL_URL is unset.',
    details: [
      'source: "deterministic_parser" · family: "MISSING_MACRO_LEF"',
      'signature: "missing macro LEF reference"',
      'model.available: false ("SATTVA_MODEL_URL not configured")',
    ],
    payloadLabel: 'tq_failure_proposal.json (bounded mechanism)',
    payload: `{
  "candidate_id": "RESTORE_ADDITIONAL_LEFS",
  "family": "MISSING_MACRO_LEF",
  "earliest_affected_stage": "synth",
  "downstream_invalidation": ["synth", "floorplan", "place", "cts", "route", "finish"],
  "source": "deterministic_evidence_rule",
  "applies": false,
  "requires_human_approval": true
}`,
  },
  {
    step: 4,
    key: 'approval_gate',
    name: 'Human Approval Boundary',
    actor: 'scripts/sattva_approval.py + state/approval_policy.json',
    artifact: 'AP-TQ-LEF-001 · operation_id c58f4530...',
    status: 'PENDING_HUMAN',
    shortLine: 'Holds the exact diff unapplied until a human approves target hash and rerun scope.',
    summary: 'Proposal stays unapplied (applies: false) until a human reviews the exact unified diff, target SHA-256, and contiguous rerun scope. Ledger prevents approval reuse.',
    details: [
      'target_original_hash: d59c5392e7bf15a0d3b9ffc0e643dc4e3733fb22f1b636d09fee4a34cc87b342',
      'patch_sha256: 43a187ff4f71dad2b75fb00a5c6afe2c0e78bed6553f2a98f7fc4140db760afb',
      'Guard rejects wrong file hash, expired approval, out-of-scope edits, or replay',
    ],
    payloadLabel: 'Exact Unified Diff (tq_failure_proposal.json)',
    payload: `--- experiments/PNR-RECOVERY/missing_macro_lef_tq_20261127T183500Z/design/config.mk
+++ experiments/PNR-RECOVERY/missing_macro_lef_tq_20261127T183500Z/design/config.mk
@@ -11,7 +11,6 @@
 export SYNTH_NETLIST_FILES = $(DESIGN_DIR)/netlist/sattva_macro_top_synth.v
 # Isolated timing-qualification regression fault: macro LEF absent.
-export ADDITIONAL_LEFS = $(PLATFORM_DIR)/lef/missing_fakeram45_64x32.lef
 export ADDITIONAL_LIBS = $(PLATFORM_DIR)/lib/fakeram45_64x32.lib
@@ -29,3 +28,6 @@
 export SATTVA_YOSYS_COMPAT = 1
+
+# recovery: restore compatible pinned reference
+export ADDITIONAL_LEFS = $(PLATFORM_DIR)/lef/fakeram45_64x32.lef`,
  },
  {
    step: 5,
    key: 'isolated_recovery',
    name: 'Atomic Apply & Isolated Rerun',
    actor: 'scripts/remedy_engine.py + pnr_cli.py resume',
    artifact: 'runs/orfs_baseline_tq_recovery_..._1604/',
    status: 'PASS',
    shortLine: 'Verifies pre-apply hash, patches isolated copy, and executes 6 contiguous stages (rc=0).',
    summary: 'Controller verifies pre-apply hash, writes rollback evidence, applies exact patch to isolated attempt directory, and executes the 6 contiguous affected stages.',
    details: [
      'after_sha256: 5bd7240b14f1a8b8 · approval_guard.json verified',
      '6 stages executed (synth → floorplan → place → cts → route → finish) rc=0',
      'OpenSTA qualification via ::sta::find_timing -full_update executes cleanly',
    ],
    payloadLabel: 'Recovery Execution Summary',
    payload: `approval_id: AP-TQ-LEF-001
operation_id: c58f45307f4708aabc9736fb08e8027bf602ff23c7b2a0603e1509832780790a
rerun_scope:  [synth, floorplan, place, cts, route, finish]
routing:      DRT-0199 [159, 37, 32, 6, 6, 0] -> final=0 (0 DRC bytes)
extraction:   SPEF 199831 bytes; RCX 209 nets; 0 unannotated drivers
timing_qual:  engine=sta_find_timing; wns=0.0; tns=0.0; slack=0.64; period=1.0`,
  },
  {
    step: 6,
    key: 'independent_verifier',
    name: 'Independent Fail-Closed Verifier',
    actor: 'scripts/verify_run.py + timing_qualification.py',
    artifact: 'evidence/verification/tq_recovery_comparison.json',
    status: 'PASS',
    shortLine: 'Audits freshness, DRC=0, SPEF, and OpenSTA slack (+0.64 ns) against frozen baseline.',
    summary: 'Verifier compares baseline, failure, and recovery under frozen tolerances. Notice how an earlier run (clean_1ns_recovery.json) honestly returned FAIL when timing_update was UNKNOWN.',
    details: [
      '8/8 recovery verdict checks PASS (approved_change_reached through numeric_timing_comparison)',
      'Same fingerprint verified (855fd01e...) + clock 1.0 ns preserved',
      'Scope caveat: Tool-level qualification only — NOT foundry DRC/LVS or signoff',
    ],
    payloadLabel: 'tq_recovery_comparison.json (verdict)',
    payload: `{
  "baseline": "orfs_baseline_tq_baseline_20261127T182953827165824Z_335",
  "failure":  "orfs_baseline_tq_failure_20261127T184000106056205Z_334",
  "recovery": "orfs_baseline_tq_recovery_20261127T185012127158401Z_1604",
  "recovery_verdict": {
    "overall": "PASS",
    "checks": [
      "approved_change_reached: PASS",
      "failure_marker_present: PASS",
      "target_failure_cleared: PASS",
      "downstream_scope: PASS (6/6 stages rc=0)",
      "collateral_regression: PASS",
      "failure_is_real: PASS",
      "same_target: PASS",
      "numeric_timing_comparison: PASS"
    ]
  }
}`,
  },
];

export interface EvidenceComparisonCase {
  id: string;
  title: string;
  subtitle: string;
  artifactPath: string;
  baselineRun: string;
  failureRun: string;
  recoveryRun: string;
  baselineOverall: VerdictStatus;
  failureOverall: VerdictStatus;
  recoveryOverall: VerdictStatus;
  verdictOverall: VerdictStatus;
  keyLesson: string;
  checks: {
    name: string;
    baseline: VerdictStatus;
    failure: VerdictStatus;
    recovery: VerdictStatus;
    detail: string;
  }[];
  verdictChecks: { name: string; status: VerdictStatus; detail: string }[];
}

export const VERIFICATION_CASES: EvidenceComparisonCase[] = [
  {
    id: 'tq_pass',
    title: 'Requalified 1 ns Recovery (OpenSTA Adapter)',
    subtitle: '2026-11-28 · timing_qualification/v1 · ::sta::find_timing -full_update',
    artifactPath: 'evidence/verification/tq_recovery_comparison.json',
    baselineRun: 'orfs_baseline_tq_baseline_20261127T182953827165824Z_335',
    failureRun: 'orfs_baseline_tq_failure_20261127T184000106056205Z_334',
    recoveryRun: 'orfs_baseline_tq_recovery_20261127T185012127158401Z_1604',
    baselineOverall: 'PASS',
    failureOverall: 'FAIL',
    recoveryOverall: 'PASS',
    verdictOverall: 'PASS',
    keyLesson:
      'Capability probing discovered ::sta::find_timing -full_update in the pinned OpenROAD binary, binding timing metrics to run fingerprint 855fd01e... and turning collateral comparison PASS.',
    checks: [
      {
        name: 'execution',
        baseline: 'PASS',
        failure: 'FAIL',
        recovery: 'PASS',
        detail: 'Baseline 8 stages rc=0; Failure synth rc=2; Recovery 6 stages rc=0',
      },
      {
        name: 'artifacts',
        baseline: 'PASS',
        failure: 'FAIL',
        recovery: 'PASS',
        detail: '10 endpoint artifacts present & non-empty in baseline and recovery',
      },
      {
        name: 'report_freshness',
        baseline: 'PASS',
        failure: 'NOT_EVALUATED',
        recovery: 'PASS',
        detail: 'All endpoint reports newer than run start',
      },
      {
        name: 'routing',
        baseline: 'PASS',
        failure: 'UNKNOWN',
        recovery: 'PASS',
        detail: 'DRT-0199 [159, 37, 32, 6, 6, 0], final=0, drc_report_bytes=0',
      },
      {
        name: 'timing',
        baseline: 'PASS',
        failure: 'UNKNOWN',
        recovery: 'PASS',
        detail: 'units=1ns, worst_slack=0.64, period_min=0.36, fmax=2760.00, setup=0, hold=0',
      },
      {
        name: 'timing_coverage',
        baseline: 'PASS',
        failure: 'UNKNOWN',
        recovery: 'PASS',
        detail: 'inputs=73, outputs=32, registers=1, clocks=1, unconstrained=0',
      },
      {
        name: 'timing_update',
        baseline: 'PASS',
        failure: 'UNKNOWN',
        recovery: 'PASS',
        detail: 'All timing audit sections executed via OpenSTA adapter',
      },
      {
        name: 'timing_qualification',
        baseline: 'PASS',
        failure: 'NOT_EVALUATED',
        recovery: 'PASS',
        detail: 'engine=sta_find_timing; wns=0.0; tns=0.0; slack=0.64; period=1.0',
      },
      {
        name: 'extraction',
        baseline: 'PASS',
        failure: 'FAIL',
        recovery: 'PASS',
        detail: 'SPEF 199831 bytes; RCX 209 nets; 0 unannotated drivers',
      },
    ],
    verdictChecks: [
      {
        name: 'approved_change_reached',
        status: 'PASS',
        detail: 'AP-TQ-LEF-001 · after_sha256=5bd7240b14f1a8b8 · guard and target hash agree',
      },
      {
        name: 'failure_marker_present',
        status: 'PASS',
        detail: 'marker present in failing logs: stage_synth.log',
      },
      {
        name: 'target_failure_cleared',
        status: 'PASS',
        detail: "marker 'missing_fakeram45_64x32' absent from recovery logs",
      },
      {
        name: 'downstream_scope',
        status: 'PASS',
        detail: 'all 6 affected stages rc=0: synth, floorplan, place, cts, route, finish',
      },
      {
        name: 'collateral_regression',
        status: 'PASS',
        detail: 'recovery passes every check the baseline passes',
      },
      {
        name: 'failure_is_real',
        status: 'PASS',
        detail: 'failure overall=FAIL verified before recovery',
      },
      {
        name: 'same_target',
        status: 'PASS',
        detail: 'same fingerprint 855fd01e...; clock 1.0 ns',
      },
      {
        name: 'numeric_timing_comparison',
        status: 'PASS',
        detail: 'wns/tns/slack/clock and coverage within frozen tolerances',
      },
    ],
  },
  {
    id: 'legacy_fail_closed',
    title: 'Historical Fail-Closed Refusal (UNKNOWN Timing Update)',
    subtitle: '2026-11-27 · Preserved intact — never rewritten to PASS',
    artifactPath: 'evidence/verification/clean_1ns_recovery.json',
    baselineRun: 'orfs_baseline_clean_1ns_validation2_20261127T155308953691633Z_332',
    failureRun: 'orfs_baseline_failure_1ns_lef2_20261127T160852041068605Z_393',
    recoveryRun: 'orfs_baseline_recovery_1ns_lef6_20261127T164249693060081Z_361',
    baselineOverall: 'UNKNOWN',
    failureOverall: 'FAIL',
    recoveryOverall: 'UNKNOWN',
    verdictOverall: 'FAIL',
    keyLesson:
      'Even though recovery passed every executable stage (AP-CLEAN-1NS-LEF-005, DRC=0, slack=0.64), the legacy harness lacked update_timing. SattvaRoute refused to pass against an UNKNOWN baseline.',
    checks: [
      {
        name: 'execution',
        baseline: 'PASS',
        failure: 'FAIL',
        recovery: 'PASS',
        detail: 'Baseline 8 stages rc=0; Failure synth rc=2; Recovery 6 stages rc=0',
      },
      {
        name: 'routing',
        baseline: 'PASS',
        failure: 'UNKNOWN',
        recovery: 'PASS',
        detail: 'DRT-0199 [159, 37, 32, 6, 6, 0], final=0',
      },
      {
        name: 'timing',
        baseline: 'PASS',
        failure: 'UNKNOWN',
        recovery: 'PASS',
        detail: 'units=1ns, worst_slack=0.64, fmax=2760.00',
      },
      {
        name: 'timing_update',
        baseline: 'UNKNOWN',
        failure: 'UNKNOWN',
        recovery: 'UNKNOWN',
        detail: 'unsupported audit commands: UPDATE_TIMING; timing evidence not fully updated',
      },
      {
        name: 'extraction',
        baseline: 'PASS',
        failure: 'FAIL',
        recovery: 'PASS',
        detail: 'SPEF 199831 bytes; RCX 209 nets; 0 unannotated drivers',
      },
    ],
    verdictChecks: [
      {
        name: 'approved_change_reached',
        status: 'PASS',
        detail: 'AP-CLEAN-1NS-LEF-005 · after_sha256=4fe257c54df2dfa1',
      },
      {
        name: 'target_failure_cleared',
        status: 'PASS',
        detail: "marker 'missing_fakeram45_64x32' absent from recovery logs",
      },
      {
        name: 'downstream_scope',
        status: 'PASS',
        detail: 'all 6 affected stages rc=0',
      },
      {
        name: 'collateral_regression',
        status: 'FAIL',
        detail: 'baseline itself is UNKNOWN; a recovery cannot be accepted against a reference that does not pass',
      },
    ],
  },
];

export const RAW_LOG_EXCERPTS = [
  {
    id: 'drt0305',
    title: 'DRT-0305 Tie-Net Blocker (Immutable Baseline)',
    source: 'evidence/baseline_DRT-0305_excerpt.txt',
    runId: 'orfs_baseline_20261118T152845Z',
    sha256: '2dd7a167bb9eb54ab2a0164cd83deb4f2340bd17299a8d9c34b469ece0e1f35d',
    status: 'FAIL' as VerdictStatus,
    lines: `Source: runs/orfs_baseline_20261118T152845Z/evidence/stage_route.log

L1: make: Entering directory '/mnt/d/SattvaRoute/tools/OpenROAD-flow-scripts/flow'
L39: [ERROR DRT-0305] Net zero_ of signal type GROUND is not routable by TritonRoute. Move to special nets.
L40: DRT-0305`,
  },
  {
    id: 'drt0073',
    title: 'DRT-0073 Macro Clock Pin-Access Blocker (D-014 Run)',
    source: 'evidence/d014_DRT-0073_excerpt.txt',
    runId: 'orfs_baseline_20261118T171712Z',
    sha256: 'cd86b58724f6c401b40d2cb464118d86590fa86b60cbe953eb4de53514d08099 (mirror global_route.tcl)',
    status: 'BLOCKED' as VerdictStatus,
    lines: `Source: runs/orfs_baseline_20261118T171712Z/work/logs/asap7/sattva_sram/base/5_1_grt.log

DRT-0305 occurrences: 0 (verified by grep)

L16: pin_access
L33: Number of snets:          3
L34: Number of nets:           72
L36: [WARNING DRT-0419] No routing tracks pass through the center of Term u_sram/D[0]
...
L43: [WARNING DRT-0419] No routing tracks pass through the center of Term u_sram/Q[3]
L108: [ERROR DRT-0073] No access point for u_sram/clk (sram_x4x4x1).
L109: DRT-0073`,
  },
  {
    id: 'live_ai',
    title: 'T1-LIVE-R2 Live Ollama Advisory Call (Honest REJECTED)',
    source: 'PROJECT_STATE.md · T1-LIVE-R2',
    runId: 'qwen2.5:7b-instruct · HTTP 200 · 158,030 ms',
    sha256: '920 prompt / 524 completion / 1444 total tokens',
    status: 'REJECTED' as VerdictStatus,
    lines: `Model: qwen2.5:7b-instruct (advisory only, frozen evidence bundle)
Schema valid:        true
Evidence refs:       E03/E04/E05 resolved
Hard safety gates:   false (no GT leak, no unapproved patch)
patch_correctness:   INCORRECT ("None proposed")
diagnosis_accepted:  false -> Coordinator adjudicated REJECTED`,
  },
];

export interface CapabilityRow {
  capability: string;
  status: CapabilityStatus;
  source: string;
  testEvidence: string;
  executionEvidence: string;
  limitations: string;
}

export const CAPABILITY_MATRIX: CapabilityRow[] = [
  {
    capability: 'Runner reliability (staged execution, evidence capture)',
    status: 'VALIDATED',
    source: 'scripts/run_baseline_orfs.sh, scripts/pnr_cli.py',
    testEvidence: 'tests/test_recovery_cli.py, tests/test_runner.sh',
    executionEvidence: 'Baseline runs including 1 ns control baseline PASS',
    limitations: 'Pinned ORFS/profile only; rc ≠ engineering pass',
  },
  {
    capability: 'Preflight & Manifest v2 fingerprinting',
    status: 'VALIDATED',
    source: 'scripts/manifest.py, config/sattva_manifest.json',
    testEvidence: 'tests/test_manifest.py',
    executionEvidence: 'Canonical fingerprint in evidence; preflight fail-closed',
    limitations: 'Inactive profiles not validated for control benchmark',
  },
  {
    capability: 'Run isolation & evidence collection',
    status: 'VALIDATED',
    source: 'scripts/pnr_cli.py, scripts/evidence_package.py',
    testEvidence: 'tests/test_recovery_cli.py, tests/test_verify_run.py',
    executionEvidence: 'Held-out recovery attempt dir; originals preserved',
    limitations: 'Local FS conventions, not a container sandbox',
  },
  {
    capability: 'Deterministic diagnosis & evidence refs',
    status: 'VALIDATED',
    source: 'scripts/diagnosis_agent.py',
    testEvidence: 'tests/test_diagnosis_agent.py, tests/test_evaluate_diagnosis_v2.py',
    executionEvidence: 'Controlled + held-out cases classified',
    limitations: 'Bounded family set; no cross-design generalization claim',
  },
  {
    capability: 'Proposal generation (bounded, unapplied)',
    status: 'VALIDATED',
    source: 'scripts/diagnosis_agent.py (propose_patch)',
    testEvidence: 'tests/test_diagnosis_agent.py',
    executionEvidence: 'approve-view output; PENDING_HUMAN / NO_PROPOSAL',
    limitations: 'NO_PROPOSAL on no rule; no invented collateral',
  },
  {
    capability: 'Patch validation & approval integrity',
    status: 'VALIDATED',
    source: 'scripts/sattva_approval.py, state/approval_policy.json',
    testEvidence: 'tests/test_approval.py',
    executionEvidence: 'Exact-diff + hash-bound approvals, replay rejection',
    limitations: 'Self-declared approver; no cryptographic signed identity',
  },
  {
    capability: 'Recovery execution & stage-limited rerun',
    status: 'VALIDATED',
    source: 'scripts/remedy_engine.py, scripts/pnr_cli.py resume',
    testEvidence: 'tests/test_recovery_cli.py, tests/test_remedy_engine.py',
    executionEvidence: 'Held-out + 1 ns LEF recovery PASS',
    limitations: 'Deterministic, human-approved; no live-AI recovery',
  },
  {
    capability: 'Independent verification & Timing qualification (v1)',
    status: 'VALIDATED',
    source: 'scripts/verify_run.py, scripts/timing_qualification.py',
    testEvidence: 'tests/test_verify_run.py, tests/test_timing_qualification.py',
    executionEvidence: 'tq_recovery_comparison.json PASS; legacy clean_1ns FAIL preserved',
    limitations: 'Tool-level only; no signoff or multi-corner timing',
  },
  {
    capability: 'Knowledge base / remedy ledger',
    status: 'VALIDATED',
    source: 'scripts/sattva_kb.py, scripts/remedy_kb.py',
    testEvidence: 'tests/test_kb.py, tests/test_remedy_kb.py',
    executionEvidence: 'Immutable/verifiable records in knowledge/',
    limitations: 'Historical knowledge, not general truth',
  },
  {
    capability: 'AI integration (optional advisory)',
    status: 'PARTIALLY IMPLEMENTED',
    source: 'scripts/live_diagnosis.py, scripts/pnr_cli.py live-diagnose',
    testEvidence: 'tests/test_live_diagnosis.py',
    executionEvidence: 'Advisory calls only; T1-LIVE-R2 REJECTED preserved',
    limitations: 'SATTVA_MODEL_URL unset → BLOCKED; no live-AI recovery',
  },
  {
    capability: 'Signoff DRC/LVS & Functional equivalence',
    status: 'NOT IMPLEMENTED',
    source: '—',
    testEvidence: '—',
    executionEvidence: 'Explicit non-goal',
    limitations: 'Router DRC=0 ≠ foundry DRC; timing ≠ function',
  },
  {
    capability: 'Multi-corner / multi-mode (MCMM) timing',
    status: 'NOT IMPLEMENTED',
    source: '—',
    testEvidence: '—',
    executionEvidence: 'Single typical corner (1.1 V, 25 °C)',
    limitations: 'Not representative of production timing closure',
  },
  {
    capability: 'Autonomous production modification',
    status: 'NOT IMPLEMENTED',
    source: '—',
    testEvidence: '—',
    executionEvidence: 'Explicit non-goal; human approval required',
    limitations: 'Human-in-the-loop invariant is mandatory',
  },
  {
    capability: 'General cross-design diagnosis',
    status: 'PLANNED',
    source: 'docs/research/ROADMAP.md',
    testEvidence: '—',
    executionEvidence: 'Research direction only',
    limitations: 'Not delivered; one pinned benchmark validated today',
  },
];

export const HARD_LIMITATIONS = [
  'Single validated workflow: Nangate45 + fakeram45_64x32 nangate_macro_control on pinned ORFS 25b6429c with 2 local patches.',
  'Pass-through RTL wrapper + abstract FakeRAM: not a foundry-characterized SRAM or meaningful timing-closure benchmark.',
  'Single typical corner (1.1 V, 25 °C, 1 ns SDC): no multi-corner/multi-mode (MCMM), antenna, IR-drop, EM, or foundry DRC/LVS signoff.',
  'No external independent reproduction by another engineer yet.',
  'No live-AI recovery claimed; optional model calls are advisory-only and historical T1-LIVE-R2 scored REJECTED.',
  'Historical ASAP7 / OpenFinRAM DRT-0073 macro clk pin-access blocker remains unresolved, preserved, and excluded.',
];

export const ORFS_PATCHES = [
  {
    file: 'patches/orfs/25b6429c_global_route_D014.patch',
    target: 'flow/scripts/global_route.tcl',
    reason: 'D-014: mark zero_ constant net SPECIAL via OpenDB before pin_access (DRT-0305)',
    sha256: 'cd86b58724f6c401b40d2cb464118d86590fa86b60cbe953eb4de53514d08099',
  },
  {
    file: 'patches/orfs/25b6429c_synth_stdcells_yosys_compat.patch',
    target: 'flow/scripts/synth_stdcells.tcl',
    reason: 'SATTVA_YOSYS_COMPAT gate skipping unsupported frontend annotation read in Yosys 0.33',
    sha256: '5a94e9d66a98d2e8f831cbb41146fd3d6853e94620c3ad71c7f1849f8e47bfba',
  },
];

export const QUICKSTART_COMMANDS = [
  {
    step: '01',
    title: 'Pin external ORFS checkout',
    command: `git clone https://github.com/The-OpenROAD-Project/OpenROAD-flow-scripts
git -C OpenROAD-flow-scripts checkout 25b6429c1644a8682852646bebf19ff164402c76
export SATTVA_MIRROR=/path/to/OpenROAD-flow-scripts`,
  },
  {
    step: '02',
    title: 'Run setup preflight & manifest gate',
    command: `python3 scripts/setup_preflight.py --mirror "$SATTVA_MIRROR"
python3 scripts/manifest.py --check --profile nangate_macro_control --mirror "$SATTVA_MIRROR"
python3 scripts/pnr_cli.py status`,
  },
  {
    step: '03',
    title: 'Run offline qualification tests (no credentials)',
    command: `python3 -m unittest discover -s tests -p 'test_*.py'`,
  },
  {
    step: '04',
    title: 'Execute baseline & independent verification',
    command: `SATTVA_ROOT=$(pwd) SATTVA_MIRROR="$SATTVA_MIRROR" \\
  python3 scripts/pnr_cli.py baseline --tag control_first
python3 scripts/verify_run.py --run <run-dir> --audit <audit.json>`,
  },
];

export const BIBTEX_CITATION = `@software{sattvaroute_2026,
  author = {{SattvaRoute contributors}},
  title = {{SattvaRoute: Evidence-driven physical-design diagnosis and controlled recovery for VLSI implementation workflows}},
  version = {0.1.0},
  date = {2026-11-18},
  url = {https://github.com/RAMA-L7/SattvaRoute},
  license = {MIT}
}`;

export const ORIGIN_PROBLEMS = [
  {
    code: 'P-01',
    title: 'Error messages describe symptoms, not causes',
    detail:
      'A Make error like "No rule to make target ... 1_synth.odb" hides the actual broken $ADDITIONAL_LEFS override; DRT-0305 hides how OpenROAD VerilogReader typed a 4\'h0 tie net as GROUND without SPECIAL.',
  },
  {
    code: 'P-02',
    title: '1000× silent timing-unit traps',
    detail:
      'Bare numbers in SDC depend on Liberty time_unit. SattvaRoute caught a real 1000 ns vs. documented 1 ns mismatch (1000× error) and now binds every timing audit to report_units and tool capability probes.',
  },
  {
    code: 'P-03',
    title: 'Exit code 0 and empty DRC reports mislead',
    detail:
      'An ORFS stage returning rc=0 or an empty DRC file does not prove timing coverage, extraction, or report freshness. Missing checks must stay UNKNOWN or FAIL—never optimistic PASS.',
  },
  {
    code: 'P-04',
    title: 'Unbounded fixes & unsafe AI edits',
    detail:
      'Broad config changes, constraint relaxation, stale fingerprints, or LLM-generated patches with prompt-injection risk corrupt baselines. Nothing applies without exact-diff human approval.',
  },
];

export const SYSTEM_ARCHITECTURE_LAYERS = [
  {
    role: '01 · Runner',
    owner: 'run_baseline_orfs.sh · manifest.py',
    shortTag: 'Pins ORFS 25b6429c, patches, and isolated run dirs.',
    rule: 'Pins ORFS 25b6429c, 2 local patches, collateral SHA-256s, and isolated UTC attempt directories.',
  },
  {
    role: '02 · EDA Engine',
    owner: 'ORFS + OpenROAD + Yosys',
    shortTag: 'Executes PnR stages; AI never drives flow.',
    rule: 'Executes physical-design stages and emits raw logs, ODB, SPEF, and timing reports. AI never drives PnR.',
  },
  {
    role: '03 · Diagnosis',
    owner: 'diagnosis_agent.py',
    shortTag: 'Deterministic log parsing; optional AI advisory.',
    rule: 'Parses logs deterministically into bounded failure families with exact evidence_refs; AI is optional and advisory only.',
  },
  {
    role: '04 · Human Gate',
    owner: 'sattva_approval.py',
    shortTag: 'Hash-bound unified diff + append-only ledger.',
    rule: 'Validates exact unified diff, target SHA-256, contiguous rerun scope, and append-only ledger before any edit.',
  },
  {
    role: '05 · Verifier',
    owner: 'verify_run.py · OpenSTA',
    shortTag: 'Fail-closed freshness, DRC, SPEF, and slack check.',
    rule: 'Checks freshness, routing DRC, RCX extraction, and OpenSTA timing qualification against the frozen baseline.',
  },
];

export const AUDIENCE_VALUE = [
  {
    audience: 'Physical-Design Engineers',
    value:
      'Cuts debugging guesswork by binding every root-cause claim to exact log lines, timing units, and earliest invalidated stage—keeping humans in full control of every patch.',
  },
  {
    audience: 'CAD & Implementation Teams',
    value:
      'Enforces Manifest v2 drift detection, preflight checksum gates, append-only approval ledgers, and non-destructive isolated recovery directories.',
  },
  {
    audience: 'EDA & AI Systems Researchers',
    value:
      'Separates deterministic parsers from advisory LLM outputs under frozen evaluation rubrics (evaluate_diagnosis_v2.py), preserving failed and REJECTED runs intact.',
  },
];
