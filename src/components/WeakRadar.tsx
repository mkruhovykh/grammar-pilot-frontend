import type { WeakCategory } from '../lib/weakSpots';

interface Props {
  categories: WeakCategory[];
}

export function WeakRadar({ categories }: Props) {
  if (categories.length < 3) return null;
  const cats = categories.slice(0, 6);
  const cx = 50, cy = 50, R = 38;
  const max = Math.max(...cats.map(c => c.total), 1);
  const points = cats.map((c, i) => {
    const angle = (i / cats.length) * Math.PI * 2 - Math.PI / 2;
    const v = c.total / max;
    return {
      x: cx + Math.cos(angle) * R * v,
      y: cy + Math.sin(angle) * R * v,
      lx: cx + Math.cos(angle) * (R + 7),
      ly: cy + Math.sin(angle) * (R + 7),
      angle, v, c,
    };
  });
  const polyPath = points.map(p => `${p.x},${p.y}`).join(' ');
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <div>
      <svg viewBox="0 0 100 100" style={{ width: '100%', height: 280, overflow: 'visible' }}>
        {rings.map((r, i) => (
          <polygon key={i}
            points={cats.map((_, j) => {
              const a = (j / cats.length) * Math.PI * 2 - Math.PI / 2;
              return `${cx + Math.cos(a) * R * r},${cy + Math.sin(a) * R * r}`;
            }).join(' ')}
            fill="none" stroke="var(--line)" strokeWidth="0.2" />
        ))}
        {cats.map((_, i) => {
          const a = (i / cats.length) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * R} y2={cy + Math.sin(a) * R}
            stroke="var(--line)" strokeWidth="0.2" />;
        })}
        <polygon points={polyPath} fill="var(--coral-500)" fillOpacity="0.18"
          stroke="var(--coral-500)" strokeWidth="0.6" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="1.4" fill="var(--coral-600)" />
            <circle cx={p.x} cy={p.y} r="2.4" fill="var(--coral-500)" fillOpacity="0.25" />
          </g>
        ))}
        {points.map((p, i) => {
          const anchor = Math.abs(p.lx - 50) < 5 ? 'middle' : (p.lx > 50 ? 'start' : 'end');
          return (
            <g key={i}>
              <text x={p.lx} y={p.ly}
                textAnchor={anchor} dominantBaseline="middle"
                style={{ fontFamily: 'var(--sans)', fontSize: 3, fontWeight: 600, fill: 'var(--ink)' }}>
                {p.c.label}
              </text>
              <text x={p.lx} y={p.ly + 3.5}
                textAnchor={anchor} dominantBaseline="middle"
                style={{ fontFamily: 'var(--mono)', fontSize: 2.3, fill: 'var(--ink-3)' }}>
                {p.c.total} {p.c.total === 1 ? 'error' : 'errors'}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        <span className="tiny">further from center → more errors</span>
        <span className="tiny mono">scaled to top: {max} errors</span>
      </div>
    </div>
  );
}
