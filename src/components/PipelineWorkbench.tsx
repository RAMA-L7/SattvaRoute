import { useState } from 'react';
import { ShieldAlert, ShieldCheck, FileCode2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  PIPELINE_STAGES,
  type DieScenarioId,
  type PipelineStage,
} from '../data/sattvaData';
import { StatusBadge } from './StatusBadge';
import { BorderBeam } from './magicui/BorderBeam';

export function PipelineWorkbench({
  onSyncDieScenario,
}: {
  onSyncDieScenario?: (id: DieScenarioId) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tamperSimulated, setTamperSimulated] = useState(false);
  const [showCriteria, setShowCriteria] = useState(false);

  const stage: PipelineStage = PIPELINE_STAGES[activeIndex];

  const handleSelectStage = (idx: number) => {
    setActiveIndex(idx);
    if (!onSyncDieScenario) return;
    if (idx <= 3) {
      onSyncDieScenario('missing_lef');
    } else {
      onSyncDieScenario('recovered');
    }
  };

  return (
    <div className="cad-frame">
      <BorderBeam durationSec={9} borderWidth={1.5} />
      {/* Header */}
      <div
        className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3"
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        <div>
          <span
            className="font-mono text-[10px] uppercase tracking-wider"
            style={{ color: 'var(--accent-copper)' }}
          >
            NANGATE_MACRO_CONTROL · 1 NS TARGET
          </span>
          <h3 className="font-display font-bold text-base mt-0.5">
            6-Stage Recovery Flow
          </h3>
        </div>
        <span
          className="font-mono text-[11px] px-2 py-0.5 border"
          style={{
            borderColor: 'var(--border-hairline)',
            color: 'var(--ink-muted)',
          }}
        >
          AI advisory: OFF
        </span>
      </div>

      {/* 6-Stage Rail */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {PIPELINE_STAGES.map((st, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => handleSelectStage(idx)}
              className="text-left p-3.5 border-b sm:border-b-0 sm:border-r last:border-r-0 cursor-pointer transition-colors relative"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: active
                  ? 'var(--bg-elevated)'
                  : 'var(--bg-surface)',
              }}
            >
              {active && (
                <span
                  className="absolute top-0 left-0 right-0 h-[2px]"
                  style={{ backgroundColor: 'var(--accent-copper)' }}
                />
              )}
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className="font-mono text-[10px]"
                  style={{
                    color: active
                      ? 'var(--accent-copper)'
                      : 'var(--ink-muted)',
                  }}
                >
                  0{st.step}
                </span>
                <StatusBadge status={st.status} compact />
              </div>
              <div className="font-display font-semibold text-xs mt-1.5 leading-snug">
                {st.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Concise Stage Pane + Artifact Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r space-y-5"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="font-mono text-[11px] uppercase"
              style={{ color: 'var(--accent-copper)' }}
            >
              STAGE 0{stage.step} / 06
            </span>
            <StatusBadge status={stage.status} />
          </div>

          <div>
            <h4 className="font-display font-bold text-xl">{stage.name}</h4>
            <p
              className="text-xs leading-relaxed mt-2"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {stage.shortLine}
            </p>
          </div>

          <div
            className="grid grid-cols-1 gap-2 text-xs font-mono"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <div
              className="p-2.5 border break-all"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <span style={{ color: 'var(--ink-muted)' }}>actor: </span>
              {stage.actor}
            </div>
            <div
              className="p-2.5 border break-all"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <span style={{ color: 'var(--ink-muted)' }}>artifact: </span>
              {stage.artifact}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCriteria((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono cursor-pointer hover:underline"
            style={{ color: 'var(--ink-muted)' }}
          >
            <span>{showCriteria ? 'Hide checks' : 'Show stage checks (3)'}</span>
            {showCriteria ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showCriteria && (
            <ul
              className="space-y-1.5 text-xs pl-3 border-l"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-secondary)',
              }}
            >
              {stage.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}

          {stage.key === 'approval_gate' && (
            <div
              className="p-3.5 border space-y-2.5"
              style={{
                borderColor: tamperSimulated
                  ? 'var(--status-fail-border)'
                  : 'var(--status-pass-border)',
                backgroundColor: tamperSimulated
                  ? 'var(--status-fail-bg)'
                  : 'var(--status-pass-bg)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold flex items-center gap-1.5">
                  {tamperSimulated ? (
                    <ShieldAlert className="w-4 h-4" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  Approval Guard
                </span>
                <button
                  type="button"
                  onClick={() => setTamperSimulated((p) => !p)}
                  className="px-2 py-0.5 text-[10px] font-mono border cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {tamperSimulated ? 'RESTORE VALID HASH' : 'SIMULATE HASH MISMATCH'}
                </button>
              </div>
              <p className="font-mono text-[11px] leading-relaxed">
                {tamperSimulated
                  ? 'BLOCKED: target_original_hash mismatch (expected d59c5392..., got e8a104ff...).'
                  : 'VERIFIED: AP-TQ-LEF-001 hashes match target config.mk.'}
              </p>
            </div>
          )}
        </div>

        {/* Right: Verbatim Artifact */}
        <div
          className="lg:col-span-7 flex flex-col"
          style={{ backgroundColor: 'var(--bg-code)', color: 'var(--ink-code)' }}
        >
          <div
            className="px-4 py-2.5 border-b flex items-center justify-between gap-2"
            style={{ borderColor: 'rgba(255,255,255,0.1)' }}
          >
            <span className="font-mono text-[11px] flex items-center gap-2 text-zinc-300">
              <FileCode2 className="w-3.5 h-3.5 text-[#E07A4B]" />
              {stage.payloadLabel}
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              VERBATIM ARTIFACT
            </span>
          </div>
          <pre className="p-4 text-[11.5px] leading-relaxed font-mono overflow-x-auto cad-scroll flex-1 m-0">
            {stage.payload.split('\n').map((line, i) => {
              let color = '#E6EBF0';
              if (line.startsWith('+') && !line.startsWith('+++')) {
                color = '#4ADE80';
              } else if (line.startsWith('-') && !line.startsWith('---')) {
                color = '#F87171';
              } else if (line.startsWith('@@')) {
                color = '#FBBF24';
              }
              return (
                <div key={i} style={{ color }}>
                  {line || ' '}
                </div>
              );
            })}
          </pre>
        </div>
      </div>
    </div>
  );
}
