import { useState } from 'react';
import { Lock, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface ArchNode {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  modules: string;
  rule: string;
  upstream: string;
  downstream: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: 'neutral' | 'accent' | 'pass' | 'advisory';
}

const ARCH_NODES: ArchNode[] = [
  {
    id: 'runner',
    code: '01',
    title: 'Runner & Manifest',
    subtitle: 'ORFS 25b6429c · SHA-256',
    modules: 'scripts/run_baseline_orfs.sh · scripts/manifest.py',
    rule: 'Pins ORFS commit 25b6429c, 2 local patches, LEF/LIB SHA-256 digests, and collision-safe UTC attempt directories.',
    upstream: 'config/sattva_manifest.json + external $SATTVA_MIRROR',
    downstream: 'Stage runner execution in isolated workdir',
    x: 24,
    y: 34,
    w: 164,
    h: 96,
    tone: 'neutral',
  },
  {
    id: 'eda',
    code: '02',
    title: 'ORFS & OpenROAD',
    subtitle: 'Yosys · TritonRoute · RCX',
    modules: 'OpenROAD · Yosys 0.33 · OpenSTA (::sta::find_timing)',
    rule: 'Executes physical-design stages and emits logs, ODB, DEF, SPEF, and timing reports. AI never drives PnR directly.',
    upstream: '01 Manifest-validated collateral & isolated config.mk',
    downstream: '03 Deterministic Diagnosis Parser',
    x: 216,
    y: 34,
    w: 164,
    h: 96,
    tone: 'neutral',
  },
  {
    id: 'diagnosis',
    code: '03',
    title: 'Diagnosis Parser',
    subtitle: 'Bounded Fault Families',
    modules: 'scripts/diagnosis_agent.py',
    rule: 'Classifies logs into bounded failure families with exact line-numbered evidence_refs. Produces unapplied proposals only.',
    upstream: 'Raw stage logs + run.json + stages.tsv',
    downstream: '04 Human Approval Boundary',
    x: 408,
    y: 34,
    w: 164,
    h: 96,
    tone: 'accent',
  },
  {
    id: 'approval',
    code: '04',
    title: 'Human Diff Gate',
    subtitle: 'Exact Hash + Ledger',
    modules: 'scripts/sattva_approval.py · state/approval_policy.json',
    rule: 'Blocks any file mutation until a human signs off the unified diff, target_original_hash, patch_sha256, and contiguous rerun scope.',
    upstream: 'Unapplied proposal (applies: false)',
    downstream: '05 Isolated Remedy & Independent Verifier',
    x: 600,
    y: 34,
    w: 164,
    h: 96,
    tone: 'accent',
  },
  {
    id: 'verifier',
    code: '05',
    title: 'Isolated Verifier',
    subtitle: 'Fail-Closed Verdict',
    modules: 'scripts/remedy_engine.py · scripts/verify_run.py',
    rule: 'Applies approved diff to an isolated attempt copy, reruns affected stages, and checks freshness, DRC=0, SPEF, and OpenSTA slack.',
    upstream: 'Approved operation_id + frozen baseline fingerprint',
    downstream: 'PASS / FAIL / UNKNOWN ledger entry',
    x: 792,
    y: 34,
    w: 164,
    h: 96,
    tone: 'pass',
  },
  {
    id: 'advisory',
    code: 'AI',
    title: 'Optional AI Advisory',
    subtitle: 'Non-Authoritative · Read-Only',
    modules: 'scripts/live_diagnosis.py · SATTVA_MODEL_URL',
    rule: 'Advisory model channel strictly isolated from patch execution. Stays BLOCKED when SATTVA_MODEL_URL is unset; historical T1-LIVE-R2 scored REJECTED.',
    upstream: 'Frozen evidence bundle only (no ground-truth leak)',
    downstream: 'Human inspection only — never writes files or approvals',
    x: 408,
    y: 184,
    w: 356,
    h: 74,
    tone: 'advisory',
  },
];

export function ArchitectureDiagram() {
  const [selectedId, setSelectedId] = useState<string>('approval');
  const activeNode =
    ARCH_NODES.find((n) => n.id === selectedId) ?? ARCH_NODES[3];

  const toneStroke = (node: ArchNode, isSelected: boolean) => {
    if (isSelected) return 'var(--accent-copper)';
    if (node.tone === 'pass') return 'var(--status-pass-border)';
    if (node.tone === 'advisory') return 'var(--status-unknown-border)';
    return 'var(--border-strong)';
  };

  return (
    <div className="cad-frame overflow-hidden">
      <div
        className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[4px] border"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--accent-copper)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            SVG BLOCK TOPOLOGY
          </span>
          <span className="font-display font-semibold text-sm">
            Deterministic Control Boundary &amp; Dependency Flow
          </span>
        </div>
        <span className="font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          Click any stage block to inspect upstream/downstream contracts
        </span>
      </div>

      {/* Responsive SVG Architecture Block Diagram */}
      <div className="p-4 sm:p-6 overflow-hidden">
        <svg
          viewBox="0 0 980 282"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="SattvaRoute 5-stage deterministic pipeline and isolated advisory AI architecture diagram"
        >
          <defs>
            <marker
              id="arch-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="6.5"
              refY="4"
              orient="auto"
            >
              <path
                d="M1,1 L7,4 L1,7 Z"
                fill="var(--accent-copper)"
              />
            </marker>
            <marker
              id="arch-arrow-muted"
              markerWidth="8"
              markerHeight="8"
              refX="6.5"
              refY="4"
              orient="auto"
            >
              <path
                d="M1,1 L7,4 L1,7 Z"
                fill="var(--ink-muted)"
              />
            </marker>
          </defs>

          {/* Main deterministic backbone zone */}
          <rect
            x="10"
            y="14"
            width="960"
            height="136"
            rx="10"
            fill="var(--bg-inset)"
            fillOpacity="0.45"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />
          <text
            x="24"
            y="26"
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="var(--font-mono)"
          >
            DETERMINISTIC EXECUTION &amp; AUDIT BACKBONE (PYTHON + OPENROAD + HASH LEDGER)
          </text>

          {/* Horizontal Arrows between 01 -> 02 -> 03 -> 04 -> 05 */}
          {[
            { x1: 188, x2: 214, hot: selectedId === 'runner' || selectedId === 'eda' },
            { x1: 380, x2: 406, hot: selectedId === 'eda' || selectedId === 'diagnosis' },
            { x1: 572, x2: 598, hot: selectedId === 'diagnosis' || selectedId === 'approval' },
            { x1: 764, x2: 790, hot: selectedId === 'approval' || selectedId === 'verifier' },
          ].map((edge, idx) => (
            <line
              key={idx}
              x1={edge.x1}
              y1={82}
              x2={edge.x2}
              y2={82}
              stroke={edge.hot ? 'var(--accent-copper)' : 'var(--ink-muted)'}
              strokeWidth={edge.hot ? 2 : 1.4}
              markerEnd={edge.hot ? 'url(#arch-arrow)' : 'url(#arch-arrow-muted)'}
            />
          ))}

          {/* Advisory link (read-only dashed path from Diagnosis <-> AI Advisory, NEVER touching Human Gate or Runner write path) */}
          <path
            d="M 490 130 L 490 182"
            stroke={
              selectedId === 'advisory' || selectedId === 'diagnosis'
                ? 'var(--status-unknown)'
                : 'var(--ink-muted)'
            }
            strokeWidth="1.4"
            strokeDasharray="4 4"
            fill="none"
            markerEnd="url(#arch-arrow-muted)"
          />
          <text
            x="500"
            y="163"
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="var(--font-mono)"
          >
            read-only context · zero file mutation rights
          </text>

          {/* Blocked write boundary line from AI Advisory toward Approval/Verifier */}
          <path
            d="M 764 221 L 874 221 L 874 140"
            stroke="var(--status-fail)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
            strokeOpacity="0.65"
            fill="none"
          />
          <rect
            x="805"
            y="186"
            width="140"
            height="22"
            rx="4"
            fill="var(--status-fail-bg)"
            stroke="var(--status-fail-border)"
            strokeWidth="1"
          />
          <text
            x="875"
            y="200"
            textAnchor="middle"
            fill="var(--status-fail)"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            NO DIRECT PNR EDIT
          </text>

          {/* Nodes */}
          {ARCH_NODES.map((node) => {
            const active = node.id === selectedId;
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onClick={() => setSelectedId(node.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="8"
                  fill={active ? 'var(--bg-elevated)' : 'var(--bg-surface)'}
                  stroke={toneStroke(node, active)}
                  strokeWidth={active ? 2 : 1.2}
                />
                {active && (
                  <rect
                    x={node.x + 1}
                    y={node.y + 1}
                    width={node.w - 2}
                    height="3"
                    rx="2"
                    fill={
                      node.tone === 'advisory'
                        ? 'var(--status-unknown)'
                        : node.tone === 'pass'
                          ? 'var(--status-pass)'
                          : 'var(--accent-copper)'
                    }
                  />
                )}
                <text
                  x={node.x + 12}
                  y={node.y + 22}
                  fill={
                    node.tone === 'advisory'
                      ? 'var(--status-unknown)'
                      : 'var(--accent-copper)'
                  }
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {node.code}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 44}
                  fill="var(--ink-primary)"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="var(--font-display)"
                >
                  {node.title}
                </text>
                <text
                  x={node.x + 12}
                  y={node.y + 64}
                  fill="var(--ink-secondary)"
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  {node.subtitle}
                </text>
                {node.tone !== 'advisory' && (
                  <text
                    x={node.x + 12}
                    y={node.y + 82}
                    fill="var(--ink-muted)"
                    fontSize="8.5"
                    fontFamily="var(--font-mono)"
                  >
                    {node.id === 'approval'
                      ? 'applies: false → signed diff'
                      : node.id === 'verifier'
                        ? 'fail-closed PASS/FAIL'
                        : 'inspect contract →'}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Contract Strip */}
      <div
        className="px-5 py-4 border-t grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        <div className="lg:col-span-5 space-y-1">
          <div className="flex items-center gap-2">
            {activeNode.tone === 'advisory' ? (
              <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: 'var(--status-unknown)' }} />
            ) : activeNode.tone === 'pass' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--status-pass)' }} />
            ) : (
              <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-copper)' }} />
            )}
            <span className="font-display font-bold text-sm">
              {activeNode.code} · {activeNode.title}
            </span>
          </div>
          <div className="font-mono text-[11px]" style={{ color: 'var(--accent-copper)' }}>
            {activeNode.modules}
          </div>
        </div>

        <div className="lg:col-span-4 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {activeNode.rule}
        </div>

        <div className="lg:col-span-3 font-mono text-[11px] space-y-1">
          <div className="truncate" style={{ color: 'var(--ink-muted)' }}>
            IN: <span style={{ color: 'var(--ink-primary)' }}>{activeNode.upstream}</span>
          </div>
          <div className="flex items-center gap-1 truncate" style={{ color: 'var(--ink-muted)' }}>
            <span>OUT:</span>
            <ArrowRight className="w-3 h-3 shrink-0" style={{ color: 'var(--accent-copper)' }} />
            <span className="truncate" style={{ color: 'var(--ink-primary)' }}>
              {activeNode.downstream}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
