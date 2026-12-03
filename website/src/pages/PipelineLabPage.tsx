import { useState } from 'react';
import { PipelineWorkbench } from '../components/PipelineWorkbench';
import { DieVisualizer3D } from '../components/DieVisualizer3D';
import type { DieScenarioId } from '../data/sattvaData';
import type { ThemeMode } from '../components/Layout';

export function PipelineLabPage({ theme }: { theme: ThemeMode }) {
  const [scenarioId, setScenarioId] = useState<DieScenarioId>('missing_lef');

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
          02 / Pipeline &amp; 3D Lab
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl">
          Diagnosis, Approval Gate &amp; 3D Die Inspector
        </h1>
        <p
          className="text-sm max-w-[54ch]"
          style={{ color: 'var(--ink-secondary)' }}
        >
          Step through the 6-stage recovery flow below to synchronize the 3D
          chip floorplan and test the SHA-256 approval boundary.
        </p>
      </div>

      <PipelineWorkbench onSyncDieScenario={setScenarioId} />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-xl">
            Synchronized 3D Layout Inspector
          </h2>
          <span
            className="font-mono text-xs"
            style={{ color: 'var(--ink-muted)' }}
          >
            Toggle layers, camera presets, or historical ASAP7 faults
          </span>
        </div>
        <DieVisualizer3D
          scenarioId={scenarioId}
          onSelectScenario={setScenarioId}
          theme={theme}
        />
      </section>
    </div>
  );
}
