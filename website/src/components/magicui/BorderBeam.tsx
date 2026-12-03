export function BorderBeam({
  durationSec = 7,
  borderWidth = 1.5,
  className = '',
}: {
  durationSec?: number;
  borderWidth?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] magic-border-beam ${className}`}
      style={{
        padding: `${borderWidth}px`,
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
        ['--beam-duration' as string]: `${durationSec}s`,
      }}
    />
  );
}
