import type { WeakCategory } from '../lib/weakSpots';

interface Props {
  categories: WeakCategory[];
}

const POSITIONS = [
  { x: 24, y: 32 },
  { x: 56, y: 22 },
  { x: 78, y: 38 },
  { x: 40, y: 50 },
  { x: 70, y: 56 },
  { x: 14, y: 56 },
  { x: 88, y: 18 },
];

export function WeakBubbles({ categories }: Props) {
  if (categories.length === 0) return null;
  const cats = categories.slice(0, POSITIONS.length);
  const max = Math.max(...cats.map(c => c.total), 1);
  const radius = (n: number) => 3 + (n / max) * 11;
  const heat = (n: number) => {
    const r = n / max;
    if (r > 0.75) return 'var(--coral-600)';
    if (r > 0.5) return 'var(--coral-500)';
    if (r > 0.3) return 'var(--amber-500)';
    if (r > 0.1) return 'var(--amber-300)';
    return 'var(--ink-3)';
  };

  return (
    <div>
      <svg viewBox="0 0 100 70" style={{ width: '100%', height: 280 }}>
        <line x1="0" y1="35" x2="100" y2="35" stroke="var(--line)" strokeWidth="0.2" />
        <line x1="50" y1="0" x2="50" y2="70" stroke="var(--line)" strokeWidth="0.2" />

        {cats.map((c, i) => {
          const p = POSITIONS[i];
          const r = radius(c.total);
          const fill = heat(c.total);
          return (
            <g key={c.id}>
              <circle cx={p.x} cy={p.y} r={r + 1.2} fill={fill} opacity="0.12" />
              <circle cx={p.x} cy={p.y} r={r} fill={fill} opacity="0.85" />
              <text x={p.x} y={p.y + 0.6} textAnchor="middle"
                style={{ fontFamily: 'var(--mono)', fontSize: 2.2, fill: 'white', fontWeight: 600 }}>
                {c.total}
              </text>
              <text x={p.x} y={p.y + r + 3.2} textAnchor="middle"
                style={{ fontFamily: 'var(--sans)', fontSize: 2.4, fill: 'var(--ink-2)', fontWeight: 500 }}>
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="tiny">size →</span>
          <span className="tiny mono" style={{ color: 'var(--ink-2)' }}>error count</span>
        </div>
        <div style={{ width: 1, height: 14, background: 'var(--line)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="tiny">color →</span>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--ink-3)' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--amber-500)' }} />
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--coral-600)' }} />
          <span className="tiny mono">intensity</span>
        </div>
      </div>
    </div>
  );
}
