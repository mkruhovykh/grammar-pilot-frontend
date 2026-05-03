import type { WeakCategory } from '../lib/weakSpots';

interface Props {
  categories: WeakCategory[];
  limit?: number;
}

export function WeakTopList({ categories, limit = 6 }: Props) {
  if (categories.length === 0) return null;
  return (
    <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
      <div className="eyebrow" style={{ marginBottom: 10 }}>Top categories · last 30 days</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {categories.slice(0, limit).map(c => (
          <div key={c.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 10px', borderRadius: 8, background: 'var(--bg-elev)'
          }}>
            <div style={{
              fontFamily: 'var(--serif)', fontSize: 22, lineHeight: 1, color: 'var(--coral-600)',
              minWidth: 32, textAlign: 'right'
            }}>{c.total}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>{c.label}</div>
              <div className="tiny mono" style={{
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
              }}>
                {c.peak ? `peak: ${c.peak}` : `${c.subs.length} tags`}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
