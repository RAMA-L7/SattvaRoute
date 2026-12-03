import type { CapabilityStatus, VerdictStatus } from '../data/sattvaData';

type AnyStatus = VerdictStatus | CapabilityStatus;

const STATUS_STYLES: Record<
  AnyStatus,
  { text: string; bg: string; border: string; dot: string }
> = {
  PASS: {
    text: 'var(--status-pass)',
    bg: 'var(--status-pass-bg)',
    border: 'var(--status-pass-border)',
    dot: 'var(--status-pass)',
  },
  VALIDATED: {
    text: 'var(--status-pass)',
    bg: 'var(--status-pass-bg)',
    border: 'var(--status-pass-border)',
    dot: 'var(--status-pass)',
  },
  FAIL: {
    text: 'var(--status-fail)',
    bg: 'var(--status-fail-bg)',
    border: 'var(--status-fail-border)',
    dot: 'var(--status-fail)',
  },
  REJECTED: {
    text: 'var(--status-fail)',
    bg: 'var(--status-fail-bg)',
    border: 'var(--status-fail-border)',
    dot: 'var(--status-fail)',
  },
  BLOCKED: {
    text: 'var(--status-fail)',
    bg: 'var(--status-fail-bg)',
    border: 'var(--status-fail-border)',
    dot: 'var(--status-fail)',
  },
  UNKNOWN: {
    text: 'var(--status-unknown)',
    bg: 'var(--status-unknown-bg)',
    border: 'var(--status-unknown-border)',
    dot: 'var(--status-unknown)',
  },
  PENDING_HUMAN: {
    text: 'var(--accent-copper)',
    bg: 'var(--accent-copper-soft)',
    border: 'var(--accent-copper)',
    dot: 'var(--accent-copper)',
  },
  'PARTIALLY IMPLEMENTED': {
    text: 'var(--status-unknown)',
    bg: 'var(--status-unknown-bg)',
    border: 'var(--status-unknown-border)',
    dot: 'var(--status-unknown)',
  },
  NOT_EVALUATED: {
    text: 'var(--status-neutral)',
    bg: 'var(--status-neutral-bg)',
    border: 'var(--status-neutral-border)',
    dot: 'var(--status-neutral)',
  },
  'NOT IMPLEMENTED': {
    text: 'var(--status-neutral)',
    bg: 'var(--status-neutral-bg)',
    border: 'var(--status-neutral-border)',
    dot: 'var(--status-neutral)',
  },
  PLANNED: {
    text: 'var(--status-neutral)',
    bg: 'var(--status-neutral-bg)',
    border: 'var(--status-neutral-border)',
    dot: 'var(--status-neutral)',
  },
};

export function StatusBadge({
  status,
  compact = false,
}: {
  status: AnyStatus;
  compact?: boolean;
}) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.NOT_EVALUATED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono uppercase tracking-wider border select-none ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      }`}
      style={{
        color: style.text,
        backgroundColor: style.bg,
        borderColor: style.border,
      }}
    >
      <span
        className="inline-block w-1.5 h-1.5 shrink-0"
        style={{ backgroundColor: style.dot }}
        aria-hidden="true"
      />
      <span>{status}</span>
    </span>
  );
}
