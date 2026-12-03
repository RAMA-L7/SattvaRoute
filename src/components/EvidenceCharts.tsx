import { useEffect, useState } from 'react';
import {
  loadNangateRealDef,
  type NangateDefBundle,
} from '../data/designGeometry';

const DRT_CONVERGENCE = [
  { iter: 'Iter 0', drc: 159 },
  { iter: 'Iter 1', drc: 37 },
  { iter: 'Iter 2', drc: 32 },
  { iter: 'Iter 3', drc: 6 },
  { iter: 'Iter 4', drc: 6 },
  { iter: 'Final', drc: 0 },
];

const FALLBACK_LAYER_COUNTS: { layer: string; segs: number; kind: string }[] = [
  { layer: 'metal2', segs: 432, kind: 'V' },
  { layer: 'metal3', segs: 690, kind: 'H' },
  { layer: 'metal4', segs: 294, kind: 'V' },
  { layer: 'metal5', segs: 156, kind: 'H' },
  { layer: 'metal6', segs: 69, kind: 'V' },
  { layer: 'metal7', segs: 17, kind: 'H' },
  { layer: 'metal8–10 (PDN)', segs: 96, kind: 'PG' },
];

export function EvidenceCharts({ isPassCase }: { isPassCase: boolean }) {
  const [bundle, setBundle] = useState<NangateDefBundle | null>(null);

  useEffect(() => {
    let active = true;
    loadNangateRealDef()
      .then((b) => {
        if (active) setBundle(b);
      })
      .catch(() => {
        // use verified static fallback counts
      });
    return () => {
      active = false;
    };
  }, []);

  const layerBars = bundle
    ? [
        ...Object.entries(bundle.stats.signalLayerSegments).map(
          ([layer, segs]) => ({
            layer,
            segs,
            kind: bundle.metalLayers[layer]?.direction?.[0] ?? 'S',
          })
        ),
        {
          layer: 'PDN M4/M7–10',
          segs: bundle.stats.specialSegmentCount,
          kind: 'PG',
        },
      ]
    : FALLBACK_LAYER_COUNTS;

  const maxSegs = Math.max(...layerBars.map((d) => d.segs), 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Chart 1: DRT-0199 Convergence Sparkbar */}
      <div className="cad-frame p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-copper)' }}>
              ROUTING CONVERGENCE
            </div>
            <h3 className="font-display font-bold text-base mt-0.5">
              DRT-0199 Violation Curve
            </h3>
          </div>
          <span
            className="font-mono text-xs font-semibold px-2 py-0.5 rounded-[5px] border"
            style={{
              color: 'var(--status-pass)',
              backgroundColor: 'var(--status-pass-bg)',
              borderColor: 'var(--status-pass-border)',
            }}
          >
            DRC = 0
          </span>
        </div>

        <svg
          viewBox="0 0 320 138"
          className="w-full h-auto block"
          role="img"
          aria-label="DRT-0199 detailed routing violation trajectory from 159 down to 0"
        >
          {/* Baseline grid line */}
          <line
            x1="12"
            y1="108"
            x2="308"
            y2="108"
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
          {DRT_CONVERGENCE.map((pt, i) => {
            const x = 18 + i * 48;
            const h = pt.drc === 0 ? 3 : Math.max(6, (pt.drc / 159) * 78);
            const y = 108 - h;
            return (
              <g key={pt.iter}>
                <rect
                  x={x}
                  y={y}
                  width="32"
                  height={h}
                  rx="3"
                  fill={pt.drc === 0 ? 'var(--status-pass)' : 'var(--accent-copper)'}
                  fillOpacity={pt.drc === 0 ? 0.95 : 0.72 - i * 0.08}
                />
                <text
                  x={x + 16}
                  y={y - 6}
                  textAnchor="middle"
                  fill={pt.drc === 0 ? 'var(--status-pass)' : 'var(--ink-primary)'}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {pt.drc}
                </text>
                <text
                  x={x + 16}
                  y="125"
                  textAnchor="middle"
                  fill="var(--ink-muted)"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                >
                  {pt.iter}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="font-mono text-[11px] flex justify-between pt-2 border-t" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }}>
          <span>drc_report_bytes</span>
          <span style={{ color: 'var(--ink-primary)' }}>0 B (baseline &amp; recovery)</span>
        </div>
      </div>

      {/* Chart 2: OpenSTA Timing Window & Extraction Audit */}
      <div className="cad-frame p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-copper)' }}>
              TIMING QUALIFICATION (1.0 NS)
            </div>
            <h3 className="font-display font-bold text-base mt-0.5">
              Slack Margin &amp; Gate Status
            </h3>
          </div>
          <span
            className="font-mono text-xs font-semibold px-2 py-0.5 rounded-[5px] border"
            style={{
              color: isPassCase ? 'var(--status-pass)' : 'var(--status-fail)',
              backgroundColor: isPassCase ? 'var(--status-pass-bg)' : 'var(--status-fail-bg)',
              borderColor: isPassCase ? 'var(--status-pass-border)' : 'var(--status-fail-border)',
            }}
          >
            {isPassCase ? 'tq/v1 PASS' : 'UNKNOWN → FAIL'}
          </span>
        </div>

        <div className="space-y-4 py-1">
          {/* Clock period budget breakdown */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-[11px]">
              <span style={{ color: 'var(--ink-secondary)' }}>1.00 ns SDC Period Budget</span>
              <span style={{ color: 'var(--ink-primary)' }}>0.36 ns delay · +0.64 ns slack</span>
            </div>
            <div
              className="h-4 rounded-[6px] overflow-hidden flex border"
              style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-inset)' }}
            >
              <div
                style={{ width: '36%', backgroundColor: 'var(--accent-copper)' }}
                title="Data arrival: 0.36 ns (Fmax 2760.00 MHz)"
              />
              <div
                style={{
                  width: '64%',
                  backgroundColor: isPassCase ? 'var(--status-pass)' : 'var(--status-unknown)',
                  opacity: 0.85,
                }}
                title="Positive slack: +0.64 ns"
              />
            </div>
            <div className="flex justify-between font-mono text-[10px]" style={{ color: 'var(--ink-muted)' }}>
              <span>Arrival 0.36 ns</span>
              <span>Slack +0.64 ns</span>
            </div>
          </div>

          {/* RCX Extraction bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-[11px]">
              <span style={{ color: 'var(--ink-secondary)' }}>RCX Parasitic Annotation</span>
              <span style={{ color: 'var(--ink-primary)' }}>209 / 209 nets (199,831 B SPEF)</span>
            </div>
            <div
              className="h-2.5 rounded-[4px] overflow-hidden"
              style={{ backgroundColor: 'var(--bg-inset)' }}
            >
              <div style={{ width: '100%', height: '100%', backgroundColor: 'var(--status-pass)' }} />
            </div>
          </div>
        </div>

        <div className="font-mono text-[11px] flex justify-between pt-2 border-t" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }}>
          <span>OpenSTA probe</span>
          <span style={{ color: isPassCase ? 'var(--status-pass)' : 'var(--status-unknown)' }}>
            {isPassCase ? '::sta::find_timing -full_update' : 'legacy update_timing missing'}
          </span>
        </div>
      </div>

      {/* Chart 3: Real 6_final.def Metal Segment Distribution */}
      <div className="cad-frame p-5 flex flex-col justify-between space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-copper)' }}>
              6_FINAL.DEF ROUTED STACK
            </div>
            <h3 className="font-display font-bold text-base mt-0.5">
              Metal Segment Distribution
            </h3>
          </div>
          <span className="font-mono text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
            1,658 + 96
          </span>
        </div>

        <div className="space-y-2">
          {layerBars.map((item) => (
            <div key={item.layer} className="grid grid-cols-12 items-center gap-2 font-mono text-[11px]">
              <span className="col-span-4 truncate" style={{ color: 'var(--ink-secondary)' }}>
                {item.layer}
              </span>
              <div
                className="col-span-6 h-2 rounded-[3px] overflow-hidden"
                style={{ backgroundColor: 'var(--bg-inset)' }}
              >
                <div
                  style={{
                    width: `${Math.max(4, Math.round((item.segs / maxSegs) * 100))}%`,
                    height: '100%',
                    backgroundColor:
                      item.kind === 'PG' ? 'var(--status-unknown)' : 'var(--accent-copper)',
                  }}
                />
              </div>
              <span className="col-span-2 text-right" style={{ color: 'var(--ink-primary)' }}>
                {item.segs}
              </span>
            </div>
          ))}
        </div>

        <div className="font-mono text-[11px] flex justify-between pt-2 border-t" style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-muted)' }}>
          <span>100 × 100 µm die</span>
          <span style={{ color: 'var(--ink-primary)' }}>1,273 inst · 105 I/O</span>
        </div>
      </div>
    </div>
  );
}
