import { useId } from 'react';

const PULSE_CELLS = [
  { x: 96, y: 72, delay: '0s' },
  { x: 264, y: 144, delay: '1.2s' },
  { x: 456, y: 96, delay: '2.4s' },
  { x: 648, y: 216, delay: '0.6s' },
  { x: 888, y: 120, delay: '1.8s' },
  { x: 1080, y: 192, delay: '3.0s' },
  { x: 192, y: 312, delay: '2.1s' },
  { x: 528, y: 360, delay: '0.9s' },
  { x: 816, y: 336, delay: '2.7s' },
  { x: 1008, y: 384, delay: '1.5s' },
];

export function DotPattern({
  width = 24,
  height = 24,
  cx = 1,
  cy = 1,
  cr = 1.15,
  className = '',
}: {
  width?: number;
  height?: number;
  cx?: number;
  cy?: number;
  cr?: number;
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 h-full w-full -z-10 ${className}`}
      style={{
        maskImage:
          'radial-gradient(ellipse 85% 65% at 50% 18%, #000 55%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 85% 65% at 50% 18%, #000 55%, transparent 100%)',
      }}
    >
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          patternContentUnits="userSpaceOnUse"
        >
          <circle cx={cx} cy={cy} r={cr} fill="var(--dot-color)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      <g>
        {PULSE_CELLS.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width={width - 2}
            height={height - 2}
            rx={3}
            fill="var(--accent-copper)"
            className="magic-grid-pulse"
            style={{ animationDelay: cell.delay }}
          />
        ))}
      </g>
    </svg>
  );
}
