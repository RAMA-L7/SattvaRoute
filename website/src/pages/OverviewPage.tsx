import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  GitCommitHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ORIGIN_PROBLEMS,
  SYSTEM_ARCHITECTURE_LAYERS,
  type DieScenarioId,
} from '../data/sattvaData';
import { DieVisualizer3D } from '../components/DieVisualizer3D';
import { StatusBadge } from '../components/StatusBadge';
import { MagicCard } from '../components/magicui/MagicCard';
import { BlurFade } from '../components/magicui/BlurFade';
import { NumberTicker } from '../components/magicui/NumberTicker';
import type { ThemeMode } from '../components/Layout';

const WHY_CARDS = [
  {
    metric: '1000×',
    title: 'Unit traps',
    note: 'Caught 1000 ns vs. 1 ns SDC error via OpenSTA unit checks.',
  },
  {
    metric: 'rc=0 ≠ PASS',
    title: 'Fail-closed verdicts',
    note: 'Missing checks stay UNKNOWN—never optimistic PASS.',
  },
  {
    metric: 'SHA-256',
    title: 'Exact-diff gate',
    note: 'Nothing edits without human approval of the file hash.',
  },
  {
    metric: 'Isolated',
    title: 'Zero contamination',
    note: 'Baselines remain immutable; reruns stay isolated.',
  },
];

export function OverviewPage({ theme }: { theme: ThemeMode }) {
  const [scenarioId, setScenarioId] = useState<DieScenarioId>('baseline');
  const [showProblemDetails, setShowProblemDetails] = useState(false);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-24 sm:space-y-28">
      {/* Hero + Interactive 3D Chip */}
      <BlurFade>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-7 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-mono text-xs px-2.5 py-0.5 rounded-[6px] border"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-copper)',
                }}
              >
                ORFS 25b6429c · Nangate45
              </span>
              <StatusBadge status="PASS" compact />
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[44px] leading-[1.06]">
              Clear engineering reasoning. Controlled recovery.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed max-w-[44ch]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Evidence-driven failure diagnosis, human-approved exact diffs, and
              fail-closed verification for OpenROAD physical design.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/pipeline"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium rounded-[8px] border transition-colors"
                style={{
                  borderColor: 'var(--accent-copper)',
                  backgroundColor: 'var(--accent-copper)',
                  color: theme === 'light' ? '#FFFFFF' : '#090E0D',
                }}
              >
                <span>Open 6-stage workbench</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/evidence"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium rounded-[8px] border transition-colors hover:bg-[var(--bg-inset)]"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--ink-primary)',
                }}
              >
                <span>Evidence ledger</span>
              </Link>
            </div>

            {/* Magic UI NumberTicker KPI Grid */}
            <div
              className="grid grid-cols-2 gap-px rounded-[10px] overflow-hidden border"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--border-hairline)',
              }}
            >
              <div
                className="p-4"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="font-display font-bold text-2xl">
                  <NumberTicker value={105} />
                </div>
                <div
                  className="text-xs mt-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Top-level ports
                </div>
              </div>
              <div
                className="p-4"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="font-display font-bold text-2xl">
                  <NumberTicker value={209} />
                </div>
                <div
                  className="text-xs mt-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Extracted RCX nets
                </div>
              </div>
              <div
                className="p-4"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div
                  className="font-display font-bold text-2xl"
                  style={{ color: 'var(--status-pass)' }}
                >
                  <NumberTicker value={0.64} decimals={2} prefix="+" suffix=" ns" />
                </div>
                <div
                  className="text-xs mt-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  1 ns worst slack
                </div>
              </div>
              <div
                className="p-4"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="font-display font-bold text-2xl">
                  <NumberTicker value={0} />
                </div>
                <div
                  className="text-xs mt-0.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Final router DRC
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <DieVisualizer3D
              scenarioId={scenarioId}
              onSelectScenario={setScenarioId}
              theme={theme}
              compact
            />
          </div>
        </section>
      </BlurFade>

      {/* Why SattvaRoute Exists */}
      <section className="space-y-6">
        <div
          className="border-b pb-4 flex flex-wrap items-end justify-between gap-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <span
              className="font-mono text-xs"
              style={{ color: 'var(--accent-copper)' }}
            >
              Why SattvaRoute
            </span>
            <h2 className="font-display font-bold text-2xl mt-1">
              Built to eliminate silent EDA guesswork
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowProblemDetails((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-[8px] border cursor-pointer hover:bg-[var(--bg-inset)]"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <span>
              {showProblemDetails
                ? 'Hide problem breakdown'
                : 'Read problem breakdown'}
            </span>
            {showProblemDetails ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WHY_CARDS.map((card, idx) => (
            <BlurFade key={card.title} delayMs={idx * 70}>
              <MagicCard className="p-6 h-full">
                <div className="space-y-2.5">
                  <div
                    className="font-mono text-base font-bold"
                    style={{ color: 'var(--accent-copper)' }}
                  >
                    {card.metric}
                  </div>
                  <h3 className="font-display font-bold text-base">
                    {card.title}
                  </h3>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {card.note}
                  </p>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>

        {showProblemDetails && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {ORIGIN_PROBLEMS.map((prob) => (
              <div
                key={prob.code}
                className="p-5 rounded-[10px] border space-y-1.5"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <div
                  className="font-mono text-xs font-semibold"
                  style={{ color: 'var(--accent-copper)' }}
                >
                  {prob.code} · {prob.title}
                </div>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {prob.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5-Stage Control Architecture */}
      <section className="space-y-6">
        <div
          className="border-b pb-4 flex flex-wrap items-end justify-between gap-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <span
              className="font-mono text-xs"
              style={{ color: 'var(--accent-copper)' }}
            >
              Control boundary
            </span>
            <h2 className="font-display font-bold text-2xl mt-1">
              Five isolated stages from run to verdict
            </h2>
          </div>
          <Link
            to="/pipeline"
            className="font-mono text-xs hover:underline flex items-center gap-1"
            style={{ color: 'var(--accent-copper)' }}
          >
            <span>Interactive lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {SYSTEM_ARCHITECTURE_LAYERS.map((layer, idx) => (
            <BlurFade key={layer.role} delayMs={idx * 65}>
              <MagicCard className="p-5 h-full">
                <div className="flex flex-col justify-between h-full gap-4">
                  <div className="space-y-1.5">
                    <div
                      className="font-mono text-xs font-semibold"
                      style={{ color: 'var(--accent-copper)' }}
                    >
                      {layer.role}
                    </div>
                    <div
                      className="font-mono text-[11px]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {layer.owner}
                    </div>
                  </div>
                  <div
                    className="pt-2 border-t text-xs leading-snug"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {layer.shortTag}
                  </div>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* 3 Verification Highlights */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <MagicCard className="p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[11px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                2026-11-28 · Timing qualification
              </span>
              <StatusBadge status="PASS" compact />
            </div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <ShieldCheck
                className="w-4 h-4"
                style={{ color: 'var(--status-pass)' }}
              />
              <span>tq_recovery_comparison.json</span>
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              OpenSTA adapter · AP-TQ-LEF-001 · 6/6 stages rc=0 · +0.64 ns
              slack.
            </p>
          </div>
        </MagicCard>

        <MagicCard className="p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[11px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                2026-11-27 · Preserved refusal
              </span>
              <StatusBadge status="FAIL" compact />
            </div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <AlertTriangle
                className="w-4 h-4"
                style={{ color: 'var(--status-fail)' }}
              />
              <span>clean_1ns_recovery.json</span>
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Legacy <code>update_timing</code> unsupported; baseline stayed{' '}
              <code>UNKNOWN</code> and verdict held <code>FAIL</code>.
            </p>
          </div>
        </MagicCard>

        <MagicCard className="p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[11px]"
                style={{ color: 'var(--ink-muted)' }}
              >
                AI safety boundary
              </span>
              <StatusBadge status="VALIDATED" compact />
            </div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <GitCommitHorizontal
                className="w-4 h-4"
                style={{ color: 'var(--accent-copper)' }}
              />
              <span>Advisory-only model role</span>
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Deterministic parsers diagnose; humans approve every patch hash.
            </p>
          </div>
        </MagicCard>
      </section>
    </div>
  );
}
