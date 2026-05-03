import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { WeakBubbles } from '../components/WeakBubbles';
import { WeakRadar } from '../components/WeakRadar';
import { WeakTopList } from '../components/WeakTopList';
import { ExerciseTypeIcon, typeLabel } from '../components/ExerciseTypeIcon';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import { buildCategories } from '../lib/weakSpots';
import { useSession } from '../hooks/useSession';
import type { WeakSpotDto, HistoryEntryDto, ExerciseType } from '../api/types';

const GETTING_STARTED_STEPS = [
  { icon: 'sparkle', label: 'Generate a session', desc: 'Go to Practice, pick a topic and exercise type, then hit Generate.', path: '/generate', color: 'var(--green-500)' },
  { icon: 'target', label: 'Check weak spots', desc: 'After 3+ sessions the bubble chart fills with your real error patterns.', path: '/weak-spots', color: '#6366f1' },
  { icon: 'history', label: 'Review mistakes', desc: 'Open any past session from History to re-read every correction.', path: '/history', color: 'var(--ink-3)' },
];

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

export function Dashboard() {
  const navigate = useNavigate();
  const session = useSession();
  const [weakSpots, setWeakSpots] = useState<WeakSpotDto[]>([]);
  const [history, setHistory] = useState<HistoryEntryDto[]>([]);
  const [viz, setViz] = useState<VizMode>('bubbles');
  const [starting, setStarting] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [dailyTarget, setDailyTarget] = useState(6);

  useEffect(() => {
    api.users.weakSpots(20).then(setWeakSpots).catch(() => {});
    api.users.history({ page: 0, size: 4 }).then(r => setHistory(r.content)).catch(() => {});
    api.users.history({ page: 0, size: 50 }).then(r => {
      const today = new Date().toDateString();
      setTodayCount(r.content.filter(h => new Date(h.answeredAt).toDateString() === today).length);
    }).catch(() => {});
    api.users.getPreferences().then(p => setDailyTarget(p.dailyExerciseCount)).catch(() => {});
  }, []);

  const [showGettingStarted, setShowGettingStarted] = useState(
    () => localStorage.getItem('gp_gs_dismissed') !== '1'
  );

  const topWeakSpot = weakSpots[0]?.tag ?? 'articles';
  const topWeakSpotLabel = topWeakSpot.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const handleStartSession = async () => {
    setStarting(true);
    const profile = await api.users.me().catch(() => null);
    const ok = await session.startSession({
      topic: topWeakSpot.replace(/_/g, ' '),
      level: profile?.level ?? 'B2',
      type: 'FIX_THE_ERROR',
      count: 6,
      sessionMode: 'GRAMMAR',
    });
    setStarting(false);
    if (ok) navigate('/exercise');
  };
  const sourceSpots = weakSpots.length > 0 ? weakSpots : FALLBACK_SPOTS;
  const categories = buildCategories(sourceSpots);

  const recentDisplay = history.length > 0
    ? history.map(h => ({
        t: h.exerciseType,
        topic: h.topic,
        when: formatRelativeTime(h.answeredAt),
        correct: h.correct,
        errs: h.errorTags.length,
      }))
    : [
        { t: 'FIX_THE_ERROR' as ExerciseType, topic: 'Quarterly review wrap-up', when: '2h ago', correct: false, errs: 2 },
        { t: 'TRANSLATE' as ExerciseType, topic: 'Sprint planning notes', when: '2h ago', correct: true, errs: 0 },
        { t: 'FILL_IN_THE_BLANK' as ExerciseType, topic: 'Present perfect at work', when: 'Yesterday', correct: true, errs: 0 },
        { t: 'REPHRASE' as ExerciseType, topic: 'Polite refusals', when: 'Yesterday', correct: false, errs: 1 },
      ];

  return (
    <>
      <Topbar
        eyebrow={new Date().toLocaleDateString('en', { weekday: 'long' })}
        title="Good morning."
      />

      <div className="scroll-y" style={{ flex: 1 }}>
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Focus card */}
        <section className="card" style={{
          padding: 28, background: 'var(--ink)', color: 'var(--ink-on-dark)',
          border: 'none', position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', right: -80, top: -80, width: 260, height: 260, borderRadius: '50%', border: '1px solid var(--coral-500)', opacity: 0.35 }} />
          <div style={{ position: 'absolute', right: -130, top: -130, width: 360, height: 360, borderRadius: '50%', border: '1px solid var(--coral-500)', opacity: 0.18 }} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'center', position: 'relative' }}>
            <div>
              <div className="eyebrow" style={{ color: 'var(--coral-400)', marginBottom: 10 }}>
                Today's focus · personalised
              </div>
              <h1 style={{
                fontFamily: 'var(--serif)', fontSize: 38, lineHeight: 1.05, letterSpacing: '-0.02em',
                color: 'var(--ink-on-dark)', fontWeight: 400, margin: 0, maxWidth: 640
              }}>
                <span style={{ fontStyle: 'italic', color: 'var(--coral-400)' }}>{topWeakSpotLabel}</span> — your most-missed pattern this week.
              </h1>
              <p style={{ marginTop: 14, color: 'rgba(246,243,238,0.65)', fontSize: 14, lineHeight: 1.6, maxWidth: 580 }}>
                8-minute session, 6 exercises. The AI tutor will build exercises targeting your weakest patterns.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 22, alignItems: 'center' }}>
                <button className="btn btn-coral btn-lg" onClick={handleStartSession} disabled={starting}>
                  {starting
                    ? <><Icon name="refresh" size={12} /> Generating…</>
                    : <><Icon name="play" size={12} /> Start session</>}
                </button>
                <button
                  className="btn btn-ghost btn-lg"
                  style={{ background: 'transparent', borderColor: 'rgba(246,243,238,0.2)', color: 'var(--ink-on-dark)' }}
                  onClick={() => navigate('/generate')}
                >
                  Pick a different topic
                </button>
              </div>
            </div>

            <div style={{
              width: 168, padding: 18, borderRadius: 14,
              background: 'rgba(246,243,238,0.06)', border: '1px solid rgba(246,243,238,0.12)'
            }}>
              <div className="eyebrow" style={{ color: 'rgba(246,243,238,0.5)', marginBottom: 12 }}>Today</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 44, lineHeight: 1, letterSpacing: '-0.02em' }}>{todayCount}<span style={{ color: 'rgba(246,243,238,0.4)' }}>/{dailyTarget}</span></div>
              <div className="tiny" style={{ color: 'rgba(246,243,238,0.55)', marginTop: 6 }}>exercises</div>
              <div style={{ height: 1, background: 'rgba(246,243,238,0.12)', margin: '14px 0' }} />
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontFamily: 'var(--serif)', fontSize: 20 }}>~8</span>
                <span className="tiny" style={{ color: 'rgba(246,243,238,0.55)' }}>min</span>
              </div>
            </div>
          </div>
        </section>

        {/* Getting started */}
        {showGettingStarted && (
          <section className="card" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: 4 }}>Getting started</div>
                <h3 className="h-2" style={{ margin: 0 }}>Three things to do first</h3>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                style={{ padding: '4px 8px', color: 'var(--ink-3)' }}
                onClick={() => {
                  localStorage.setItem('gp_gs_dismissed', '1');
                  setShowGettingStarted(false);
                }}
              >
                <Icon name="x" size={13} /> Dismiss
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {GETTING_STARTED_STEPS.map((s, i) => (
                <div key={s.path}
                  className="card"
                  style={{
                    padding: '14px 16px', cursor: 'pointer',
                    background: 'var(--bg-sunken)', border: '1px solid var(--line)',
                  }}
                  onClick={() => navigate(s.path)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                      background: s.color, display: 'grid', placeItems: 'center', color: '#fff',
                    }}>
                      <Icon name={s.icon} size={14} />
                    </div>
                    <span style={{
                      width: 20, height: 20, borderRadius: '50%',
                      background: 'var(--bg-elev)', border: '1px solid var(--line-2)',
                      display: 'grid', placeItems: 'center',
                      fontSize: 11, fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--ink-2)',
                    }}>{i + 1}</span>
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{s.label}</div>
                  <div className="tiny" style={{ lineHeight: 1.55, color: 'var(--ink-2)' }}>{s.desc}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="info" size={13} style={{ color: 'var(--ink-3)', flexShrink: 0 }} />
              <span className="tiny" style={{ color: 'var(--ink-3)' }}>
                Not sure where to start? Go through the <button className="btn btn-ghost btn-sm" style={{ padding: '0 4px', fontSize: 11.5 }} onClick={() => navigate('/onboarding?tour=true')}>app tour</button> again anytime.
              </span>
            </div>
          </section>
        )}

        {/* Two-up: heatmap + recent */}
        <section style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 18 }}>
          <div className="card" style={{ padding: 22 }}>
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
            <div className="tiny" style={{ marginBottom: 18 }}>
              {viz === 'bubbles'
                ? 'Each bubble = one grammar category. Bigger = more errors. Hotter color = higher intensity.'
                : 'Distance from center shows how many errors per category. Outer points = more errors.'}
            </div>
            {viz === 'bubbles'
              ? <WeakBubbles categories={categories} />
              : <WeakRadar categories={categories} />}
            <WeakTopList categories={categories} />
          </div>

          <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
              <h3 className="h-2">Recent activity</h3>
              <a className="tiny mono" style={{ color: 'var(--ink-2)', cursor: 'pointer' }} onClick={() => navigate('/history')}>view all →</a>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recentDisplay.map((r, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 0',
                  borderTop: i === 0 ? '1px solid var(--line)' : 'none',
                  borderBottom: '1px solid var(--line)'
                }}>
                  <ExerciseTypeIcon type={r.t} size={15} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.topic}
                    </div>
                    <div className="tiny mono" style={{ marginTop: 2 }}>
                      {typeLabel(r.t)} · {r.when}
                    </div>
                  </div>
                  {r.correct ? (
                    <span className="chip chip-green">
                      <Icon name="check" size={12} stroke={2.5} /> Correct
                    </span>
                  ) : (
                    <span className="chip chip-coral">{r.errs} {r.errs === 1 ? 'error' : 'errors'}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      </div>
    </>
  );
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  if (hours < 48) return 'Yesterday';
  return `${Math.floor(hours / 24)}d ago`;
}
