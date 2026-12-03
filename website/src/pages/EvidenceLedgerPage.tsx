import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  VERIFICATION_CASES,
  RAW_LOG_EXCERPTS,
} from '../data/sattvaData';
import { StatusBadge } from '../components/StatusBadge';
import { MagicCard } from '../components/magicui/MagicCard';
import { EvidenceCharts } from '../components/EvidenceCharts';

export function EvidenceLedgerPage() {
  const [selectedCaseId, setSelectedCaseId] = useState(VERIFICATION_CASES[0].id);
  const [selectedLogId, setSelectedLogId] = useState(RAW_LOG_EXCERPTS[0].id);
  const [showChecksTable, setShowChecksTable] = useState(false);
  const [showVerdictChecks, setShowVerdictChecks] = useState(false);
  const [showLogsDrawer, setShowLogsDrawer] = useState(false);

  const activeCase =
    VERIFICATION_CASES.find((c) => c.id === selectedCaseId) ??
    VERIFICATION_CASES[0];

  const activeLog =
    RAW_LOG_EXCERPTS.find((l) => l.id === selectedLogId) ?? RAW_LOG_EXCERPTS[0];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-16">
      <div
        className="border-b pb-5 space-y-2"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span
          className="font-mono text-xs"
          style={{ color: 'var(--accent-copper)' }}
        >
          03 / Evidence &amp; Ledger
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl">
          Verification Runs &amp; Verbatim Excerpts
        </h1>
        <p
          className="text-sm max-w-[54ch]"
          style={{ color: 'var(--ink-secondary)' }}
        >
          Compare the requalified OpenSTA recovery against the preserved
          fail-closed refusal.
        </p>
      </div>

      {/* Case Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VERIFICATION_CASES.map((vc) => {
          const active = vc.id === selectedCaseId;
          return (
            <button
              key={vc.id}
              type="button"
              onClick={() => setSelectedCaseId(vc.id)}
              className="cad-frame p-5 text-left cursor-pointer transition-colors"
              style={{
                borderColor: active
                  ? 'var(--accent-copper)'
                  : 'var(--border-hairline)',
                backgroundColor: active
                  ? 'var(--bg-elevated)'
                  : 'var(--bg-surface)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-xs"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {vc.artifactPath.replace('evidence/verification/', '')}
                </span>
                <StatusBadge status={vc.verdictOverall} compact />
              </div>
              <div className="font-display font-bold text-lg mt-2">
                {vc.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Visual Metric Charts */}
      <EvidenceCharts isPassCase={activeCase.verdictOverall === 'PASS'} />

      {/* Compact Run Scorecards + Check Matrix */}
      <div className="cad-frame overflow-hidden">
        <div
          className="p-5 border-b space-y-4"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-bold text-lg">
              {activeCase.title}
            </h2>
            <StatusBadge status={activeCase.verdictOverall} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { role: 'Baseline', id: activeCase.baselineRun, st: activeCase.baselineOverall },
              { role: 'Failure', id: activeCase.failureRun, st: activeCase.failureOverall },
              { role: 'Recovery', id: activeCase.recoveryRun, st: activeCase.recoveryOverall },
            ].map((run) => (
              <MagicCard key={run.role} className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="font-mono text-[11px]"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {run.role}
                    </div>
                    <div className="font-mono text-xs truncate mt-0.5">
                      {run.id}
                    </div>
                  </div>
                  <StatusBadge status={run.st} compact />
                </div>
              </MagicCard>
            ))}
          </div>
        </div>

        <div
          className="px-5 py-3.5 border-b"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <button
            type="button"
            onClick={() => setShowChecksTable((p) => !p)}
            className="inline-flex items-center gap-1.5 font-mono text-xs cursor-pointer hover:underline"
            style={{ color: 'var(--accent-copper)' }}
          >
            <span>
              {showChecksTable
                ? 'Hide per-check matrix table'
                : `Inspect per-check matrix table (${activeCase.checks.length} checks)`}
            </span>
            {showChecksTable ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {showChecksTable && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className="border-b font-mono text-[11px]"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-inset)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <th className="py-3 px-4">Check</th>
                  <th className="py-3 px-3">Baseline</th>
                  <th className="py-3 px-3">Failure</th>
                  <th className="py-3 px-3">Recovery</th>
                  <th className="py-3 px-4">Observed detail</th>
                </tr>
              </thead>
              <tbody>
                {activeCase.checks.map((row) => (
                  <tr
                    key={row.name}
                    className="border-b last:border-b-0"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <td className="py-3 px-4 font-mono font-medium">
                      {row.name}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={row.baseline} compact />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={row.failure} compact />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={row.recovery} compact />
                    </td>
                    <td
                      className="py-3 px-4 font-mono text-[11px]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {row.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div
          className="px-5 py-3.5 border-t"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <button
            type="button"
            onClick={() => setShowVerdictChecks((p) => !p)}
            className="inline-flex items-center gap-1.5 font-mono text-xs cursor-pointer hover:underline"
            style={{ color: 'var(--accent-copper)' }}
          >
            <span>
              {showVerdictChecks
                ? 'Hide recovery verdict assertions'
                : `Inspect recovery_verdict assertions (${activeCase.verdictChecks.length})`}
            </span>
            {showVerdictChecks ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showVerdictChecks && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-3">
              {activeCase.verdictChecks.map((vc) => (
                <div
                  key={vc.name}
                  className="p-3 rounded-[8px] border flex items-start justify-between gap-3"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-elevated)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold">
                      {vc.name}
                    </div>
                    <div
                      className="font-mono text-[11px] mt-0.5 break-words"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {vc.detail}
                    </div>
                  </div>
                  <StatusBadge status={vc.status} compact />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Preserved Log Excerpts (Toggleable Drawer) */}
      <section className="cad-frame p-5 space-y-4">
        <button
          type="button"
          onClick={() => setShowLogsDrawer((p) => !p)}
          className="w-full flex items-center justify-between gap-2 cursor-pointer text-left"
        >
          <div>
            <h2 className="font-display font-bold text-lg">
              Preserved Raw Failure &amp; Live-AI Excerpts ({RAW_LOG_EXCERPTS.length})
            </h2>
            <p className="font-mono text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              Immutable DRT-0305, DRT-0073, and T1-LIVE-R2 REJECTED logs
            </p>
          </div>
          {showLogsDrawer ? (
            <ChevronUp className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0" />
          )}
        </button>

        {showLogsDrawer && (
          <div className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex flex-wrap gap-2">
              {RAW_LOG_EXCERPTS.map((log) => {
                const active = log.id === selectedLogId;
                return (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => setSelectedLogId(log.id)}
                    className="px-3 py-1.5 text-xs font-mono rounded-[8px] border cursor-pointer flex items-center gap-2 transition-colors"
                    style={{
                      borderColor: active
                        ? 'var(--accent-copper)'
                        : 'var(--border-hairline)',
                      backgroundColor: active
                        ? 'var(--bg-elevated)'
                        : 'var(--bg-surface)',
                    }}
                  >
                    <span>{log.title}</span>
                    <StatusBadge status={log.status} compact />
                  </button>
                );
              })}
            </div>

            <div className="cad-frame overflow-hidden">
              <div
                className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <span>{activeLog.source}</span>
                <span style={{ color: 'var(--ink-muted)' }}>
                  {activeLog.runId}
                </span>
              </div>
              <pre
                className="p-4 text-xs font-mono leading-relaxed overflow-x-auto m-0"
                style={{
                  backgroundColor: 'var(--bg-code)',
                  color: 'var(--ink-code)',
                }}
              >
                {activeLog.lines}
              </pre>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
