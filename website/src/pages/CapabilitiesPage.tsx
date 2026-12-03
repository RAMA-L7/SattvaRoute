import { useMemo, useState } from 'react';
import { Search, AlertOctagon, ChevronDown, ChevronUp } from 'lucide-react';
import {
  CAPABILITY_MATRIX,
  HARD_LIMITATIONS,
  type CapabilityStatus,
} from '../data/sattvaData';
import { StatusBadge } from '../components/StatusBadge';

const FILTERS: ('ALL' | CapabilityStatus)[] = [
  'ALL',
  'VALIDATED',
  'PARTIALLY IMPLEMENTED',
  'NOT IMPLEMENTED',
  'PLANNED',
];

export function CapabilitiesPage() {
  const [filter, setFilter] = useState<'ALL' | CapabilityStatus>('ALL');
  const [query, setQuery] = useState('');
  const [showTable, setShowTable] = useState(false);
  const [showLimits, setShowLimits] = useState(false);

  const counts = useMemo(() => {
    const map: Record<CapabilityStatus, number> = {
      VALIDATED: 0,
      'PARTIALLY IMPLEMENTED': 0,
      'NOT IMPLEMENTED': 0,
      PLANNED: 0,
    };
    for (const r of CAPABILITY_MATRIX) {
      map[r.status] += 1;
    }
    return map;
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAPABILITY_MATRIX.filter((r) => {
      if (filter !== 'ALL' && r.status !== filter) return false;
      if (!q) return true;
      return (
        r.capability.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.limitations.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-14">
      <div
        className="border-b pb-5 space-y-2"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <span
          className="font-mono text-xs"
          style={{ color: 'var(--accent-copper)' }}
        >
          04 / Capabilities &amp; Limits
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl">
          Capability Matrix &amp; Non-Goals
        </h1>
        <p
          className="text-sm max-w-[54ch]"
          style={{ color: 'var(--ink-secondary)' }}
        >
          Audited directly from source code, tests, and execution evidence.
        </p>
      </div>

      {/* Explicit Boundary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { left: 'Router DRC=0', right: 'Foundry DRC' },
          { left: 'Static Timing', right: 'Functional Signoff' },
          { left: 'Exit Code rc=0', right: 'Engineering Acceptance' },
        ].map((item) => (
          <div
            key={item.left}
            className="cad-frame p-4 flex items-center justify-between gap-2 font-mono text-xs"
          >
            <span>{item.left}</span>
            <span
              className="font-bold px-2 py-0.5 rounded-[6px]"
              style={{
                color: 'var(--status-fail)',
                backgroundColor: 'var(--status-fail-bg)',
              }}
            >
              ≠
            </span>
            <span style={{ color: 'var(--ink-secondary)' }}>{item.right}</span>
          </div>
        ))}
      </div>

      {/* Visual Capability Coverage Chart */}
      <div className="cad-frame p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-copper)' }}>
              AUDITED CAPABILITY COVERAGE ({CAPABILITY_MATRIX.length} ITEMS)
            </div>
            <h2 className="font-display font-bold text-lg mt-0.5">
              Validated Scope vs. Explicit Non-Goals
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
            9 validated · 1 partial · 3 non-goals · 1 planned
          </span>
        </div>

        <div className="h-3.5 rounded-[6px] overflow-hidden flex border" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-inset)' }}>
          <div style={{ width: `${(counts.VALIDATED / CAPABILITY_MATRIX.length) * 100}%`, backgroundColor: 'var(--status-pass)' }} title={`VALIDATED: ${counts.VALIDATED}`} />
          <div style={{ width: `${(counts['PARTIALLY IMPLEMENTED'] / CAPABILITY_MATRIX.length) * 100}%`, backgroundColor: 'var(--status-unknown)' }} title={`PARTIALLY IMPLEMENTED: ${counts['PARTIALLY IMPLEMENTED']}`} />
          <div style={{ width: `${(counts['NOT IMPLEMENTED'] / CAPABILITY_MATRIX.length) * 100}%`, backgroundColor: 'var(--status-fail)' }} title={`NOT IMPLEMENTED: ${counts['NOT IMPLEMENTED']}`} />
          <div style={{ width: `${(counts.PLANNED / CAPABILITY_MATRIX.length) * 100}%`, backgroundColor: 'var(--ink-muted)' }} title={`PLANNED: ${counts.PLANNED}`} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          {[
            { label: 'VALIDATED', count: counts.VALIDATED, color: 'var(--status-pass)' },
            { label: 'PARTIAL', count: counts['PARTIALLY IMPLEMENTED'], color: 'var(--status-unknown)' },
            { label: 'NON-GOAL / OFF', count: counts['NOT IMPLEMENTED'], color: 'var(--status-fail)' },
            { label: 'PLANNED', count: counts.PLANNED, color: 'var(--ink-muted)' },
          ].map((item) => (
            <div key={item.label} className="p-3 rounded-[8px] border flex items-center justify-between" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}>
              <span style={{ color: 'var(--ink-secondary)' }}>{item.label}</span>
              <span className="font-bold text-sm" style={{ color: item.color }}>{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFilter(f);
                  setShowTable(true);
                }}
                className="px-2.5 py-1.5 text-[11px] font-mono rounded-[8px] border cursor-pointer transition-colors"
                style={{
                  borderColor: active
                    ? 'var(--accent-copper)'
                    : 'var(--border-hairline)',
                  backgroundColor: active
                    ? 'var(--accent-copper)'
                    : 'var(--bg-surface)',
                  color: active ? 'var(--bg-canvas)' : 'var(--ink-secondary)',
                }}
              >
                {f}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--ink-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim()) setShowTable(true);
            }}
            placeholder="Filter capability"
            aria-label="Filter capability matrix"
            className="w-full pl-8 pr-3 py-1.5 text-xs font-mono rounded-[8px] border focus:outline-none"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          />
        </div>
      </div>

      {/* Toggleable Raw Capability Matrix Drawer */}
      <div className="cad-frame overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTable((p) => !p)}
          className="w-full px-5 py-4 flex items-center justify-between gap-2 cursor-pointer text-left"
          style={{ backgroundColor: 'var(--bg-elevated)' }}
        >
          <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-copper)' }}>
            {showTable
              ? `Hide full capability matrix (${rows.length} shown)`
              : `Inspect full capability matrix (${rows.length} rows · module & scope limits)`}
          </span>
          {showTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showTable && (
          <div className="overflow-x-auto border-t" style={{ borderColor: 'var(--border-hairline)' }}>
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
                  <th className="py-3 px-4">Capability</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Module</th>
                  <th className="py-3 px-4">Scope limit</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.capability}
                    className="border-b last:border-b-0 align-top"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <td className="py-3.5 px-4 font-medium min-w-[220px]">
                      {row.capability}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <StatusBadge status={row.status} compact />
                    </td>
                    <td
                      className="py-3.5 px-3 font-mono text-[11px]"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {row.source}
                    </td>
                    <td
                      className="py-3.5 px-4 text-xs"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {row.limitations}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Collapsible Full Limitations */}
      <div className="cad-frame p-5">
        <button
          type="button"
          onClick={() => setShowLimits((p) => !p)}
          className="w-full flex items-center justify-between gap-2 cursor-pointer text-left"
        >
          <span className="font-display font-bold text-base flex items-center gap-2">
            <AlertOctagon
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--status-unknown)' }}
            />
            <span>Full research limitations ({HARD_LIMITATIONS.length})</span>
          </span>
          {showLimits ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showLimits && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4">
            {HARD_LIMITATIONS.map((lim, idx) => (
              <div
                key={lim}
                className="p-3 rounded-[8px] border text-xs leading-relaxed flex items-start gap-2.5"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <span
                  className="font-mono text-[11px] font-semibold shrink-0"
                  style={{ color: 'var(--accent-copper)' }}
                >
                  0{idx + 1}
                </span>
                <span>{lim}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
