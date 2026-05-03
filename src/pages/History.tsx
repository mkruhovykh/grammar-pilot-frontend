import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { ExerciseTypeIcon, typeLabel } from '../components/ExerciseTypeIcon';
import { api } from '../api/client';
import type { SessionHistoryDto, WeakSpotDto } from '../api/types';

export function History() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<SessionHistoryDto[]>([]);
  const [weakSpots, setWeakSpots] = useState<WeakSpotDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.sessions.history(50).then(setSessions).catch(() => {}).finally(() => setLoading(false));
    api.users.weakSpots(5).then(setWeakSpots).catch(() => {});
  }, []);

  const grouped = groupByDay(sessions);
  const totalCorrect = sessions.reduce((s, x) => s + x.correct, 0);
  const totalAttempts = sessions.reduce((s, x) => s + x.total, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return (
    <>
      <Topbar eyebrow={`${sessions.length} sessions`} title="History" />

      <div className="scroll-y" style={{ flex: 1, padding: '28px 32px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: 28 }}>
        {/* Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}><span className="spinner" /></div>
          ) : grouped.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <div className="body">No history yet. Complete some sessions first!</div>
            </div>
          ) : grouped.map(d => (
            <div key={d.label}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <h3 className="h-3" style={{ color: 'var(--ink)' }}>{d.label}</h3>
                <span className="tiny mono">
                  {d.items.length} session{d.items.length !== 1 ? 's' : ''}
                </span>
                <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {d.items.map(s => {
                  const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                  const allCorrect = s.correct === s.total;
                  const scoreColor = allCorrect ? 'var(--green-700)' : pct >= 50 ? 'var(--amber-700)' : 'var(--coral-600)';

                  return (
                    <div key={s.id} className="card" style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: '52px 1fr auto', alignItems: 'center', gap: 16, cursor: 'pointer' }} onClick={() => navigate(`/sessions/${s.id}/review`)}>
                      {/* Score circle */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: '50%',
                          border: `2.5px solid ${scoreColor}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontFamily: 'var(--serif)', fontSize: 14, color: scoreColor, lineHeight: 1
                        }}>
                          {s.correct}/{s.total}
                        </div>
                      </div>

                      {/* Main info */}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <ExerciseTypeIcon type={s.type} size={12} />
                          <span style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {s.topic}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <span className="chip chip-mono" style={{ height: 18, fontSize: 10, padding: '0 6px' }}>{s.level}</span>
                          <span className="chip chip-mono" style={{ height: 18, fontSize: 10, padding: '0 6px' }}>{typeLabel(s.type)}</span>
                          <span className="chip chip-mono" style={{ height: 18, fontSize: 10, padding: '0 6px' }}>{s.mode === 'GRAMMAR' ? 'Grammar' : 'Scenario'}</span>
                        </div>
                      </div>

                      {/* Time + score bar */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                        <span className="tiny mono" style={{ color: 'var(--ink-3)' }}>
                          {new Date(s.createdAt).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false })}
                        </span>
                        <div style={{ width: 80, height: 4, background: 'var(--bg-sunken)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: scoreColor, borderRadius: 2 }} />
                        </div>
                        <span className="tiny mono" style={{ color: scoreColor }}>{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Right rail */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Overall accuracy</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--serif)', fontSize: 38, lineHeight: 1 }}>
                {accuracy}<span style={{ fontSize: 22, color: 'var(--ink-3)' }}>%</span>
              </span>
            </div>
            <div className="tiny" style={{ marginBottom: 16 }}>
              {totalCorrect} correct out of {totalAttempts} exercises across {sessions.length} sessions
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 60 }}>
              {sessions.slice(-14).map((s, i, arr) => {
                const pct = s.total > 0 ? (s.correct / s.total) * 100 : 0;
                return (
                  <div key={s.id} style={{
                    flex: 1, height: `${Math.max(pct, 8)}%`,
                    background: i === arr.length - 1 ? 'var(--coral-500)' : 'var(--ink)',
                    opacity: i === arr.length - 1 ? 1 : 0.2 + (pct / 100) * 0.6,
                    borderRadius: 2
                  }} />
                );
              })}
            </div>
            <div className="tiny mono" style={{ marginTop: 6, color: 'var(--ink-3)' }}>last {Math.min(sessions.length, 14)} sessions</div>
          </div>

          <div className="card" style={{ padding: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Most-flagged tags</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(weakSpots.length > 0
                ? weakSpots.map(ws => ({ t: ws.tag, n: ws.errorCount, max: Math.max(...weakSpots.map(w => w.errorCount), 1) }))
                : [
                    { t: 'articles', n: 42, max: 50 },
                    { t: 'subject_verb_agreement', n: 28, max: 50 },
                    { t: 'tenses', n: 19, max: 50 },
                  ]
              ).map(r => (
                <div key={r.t}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span className="mono" style={{ fontSize: 11 }}>{r.t}</span>
                    <span className="tiny mono">{r.n}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--bg-sunken)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${(r.n / r.max) * 100}%`, height: '100%', background: 'var(--coral-500)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

function groupByDay(sessions: SessionHistoryDto[]): { label: string; items: SessionHistoryDto[] }[] {
  const groups: Record<string, SessionHistoryDto[]> = {};
  for (const s of sessions) {
    const d = new Date(s.createdAt);
    const key = d.toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' });
    (groups[key] ??= []).push(s);
  }
  return Object.entries(groups).map(([label, items]) => ({ label, items }));
}
