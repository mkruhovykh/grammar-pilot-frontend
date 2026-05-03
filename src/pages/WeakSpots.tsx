import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { WeakBubbles } from '../components/WeakBubbles';
import { WeakRadar } from '../components/WeakRadar';
import { WeakTopList } from '../components/WeakTopList';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import { buildCategories } from '../lib/weakSpots';
import type { WeakSpotDto } from '../api/types';

type VizMode = 'bubbles' | 'radar';

const FALLBACK_SPOTS: WeakSpotDto[] = [
  { tag: 'definite_article', errorCount: 18, lastSeen: '' },
  { tag: 'indefinite_article', errorCount: 14, lastSeen: '' },
  { tag: 'present_perfect_vs_past', errorCount: 14, lastSeen: '' },
  { tag: 'past_continuous', errorCount: 9, lastSeen: '' },
  { tag: 'time_prepositions', errorCount: 8, lastSeen: '' },
  { tag: 'collective_nouns', errorCount: 7, lastSeen: '' },
  { tag: 'second_cond', errorCount: 4, lastSeen: '' },
  { tag: 'should_have', errorCount: 4, lastSeen: '' },
];

export function WeakSpots() {
  const navigate = useNavigate();
  const [weakSpots, setWeakSpots] = useState<WeakSpotDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [viz, setViz] = useState<VizMode>('bubbles');

  useEffect(() => {
    api.users.weakSpots(20).then(setWeakSpots).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const sourceSpots = weakSpots.length > 0 ? weakSpots : FALLBACK_SPOTS;
  const categories = buildCategories(sourceSpots);

  const description = viz === 'bubbles'
    ? 'Each bubble = one grammar category. Bigger = more errors. Hotter color = higher intensity.'
    : 'Distance from center shows how many errors per category. Outer points = more errors.';

  return (
    <>
      <Topbar
        eyebrow="Weak spots · personalised"
        title="Your grammar heat map"
        actions={
          <button className="btn btn-coral btn-sm" onClick={() => navigate('/generate')}>
            <Icon name="target" size={12} /> Practice weak spots
          </button>
        }
      />

      <div className="scroll-y" style={{ flex: 1, padding: '28px 40px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4, gap: 12 }}>
              <h3 className="h-2">Weak-spot map</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="seg">
                  <button className={'seg-item' + (viz === 'bubbles' ? ' active' : '')} onClick={() => setViz('bubbles')}>Bubbles</button>
                  <button className={'seg-item' + (viz === 'radar' ? ' active' : '')} onClick={() => setViz('radar')}>Radar</button>
                </div>
                <span className="tiny mono">last 30 days</span>
              </div>
            </div>
            <div className="tiny" style={{ marginBottom: 22 }}>
              {description}
            </div>

            {loading ? (
              <div style={{ padding: 40, textAlign: 'center' }}><span className="spinner" /></div>
            ) : viz === 'bubbles' ? (
              <WeakBubbles categories={categories} />
            ) : (
              <WeakRadar categories={categories} />
            )}

            <WeakTopList categories={categories} />
          </div>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Top categories</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {categories.slice(0, 8).map(cat => {
                const max = Math.max(...categories.map(c => c.total), 1);
                return (
                  <div key={cat.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{cat.label}</span>
                      <span className="tiny mono">{cat.total}</span>
                    </div>
                    <div style={{ height: 4, background: 'var(--bg-sunken)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ width: `${(cat.total / max) * 100}%`, height: '100%', background: 'var(--coral-500)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
