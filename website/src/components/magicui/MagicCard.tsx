import { useState, type ReactNode, type MouseEvent } from 'react';

export function MagicCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords(null)}
      className={`relative overflow-hidden rounded-[12px] border transition-colors duration-200 ${className}`}
      style={{
        borderColor: 'var(--border-hairline)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      {coords && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, var(--spotlight-color), transparent 75%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
