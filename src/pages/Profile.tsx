import { useEffect, useRef, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { CefrLevel, ExplanationDepth, FeedbackStyle, HintBehaviour, UserPreferencesDto, UserProfileDto, WeakSpotDto } from '../api/types';

const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const levelLabels: Record<CefrLevel, string> = {
  A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate',
  B2: 'Upper-int.', C1: 'Advanced', C2: 'Proficient',
};

function Seg<T extends string>({
  options, value, onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg" style={{ background: 'var(--bg-elev)' }}>
      {options.map(o => (
        <button
          key={o.value}
          className={'seg-item' + (o.value === value ? ' active' : '')}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const exerciseCounts = [3, 6, 9, 12, 15];

export function Profile() {
  const [profile, setProfile] = useState<UserProfileDto | null>(null);
  const [weakSpots, setWeakSpots] = useState<WeakSpotDto[]>([]);
  const [editing, setEditing] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>('B2');
  const [saving, setSaving] = useState(false);

  const [totalAnswered, setTotalAnswered] = useState<number | null>(null);
  const [prefs, setPrefs] = useState<UserPreferencesDto | null>(null);
  const [prefsSaveState, setPrefsSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPrefs = useRef<UserPreferencesDto | null>(null);

  useEffect(() => {
    api.users.me().then(p => { setProfile(p); setSelectedLevel(p.level); }).catch(() => {});
    api.users.weakSpots(5).then(setWeakSpots).catch(() => {});
    api.users.getPreferences().then(setPrefs).catch(() => {});
    api.users.history({ page: 0, size: 1 }).then(r => setTotalAnswered(r.totalElements)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.users.updateProfile(selectedLevel);
      setProfile(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) setSelectedLevel(profile.level);
    setEditing(false);
  };

  const savePrefs = (next: UserPreferencesDto) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setPrefsSaveState('saving');
    saveTimer.current = setTimeout(async () => {
      try {
        await api.users.updatePreferences(next);
        setPrefsSaveState('saved');
        setTimeout(() => setPrefsSaveState('idle'), 2000);
      } catch {
        setPrefs(prevPrefs.current);
        setPrefsSaveState('error');
        setTimeout(() => setPrefsSaveState('idle'), 3000);
      }
    }, 400);
  };

  const updatePref = <K extends keyof UserPreferencesDto>(key: K, value: UserPreferencesDto[K]) => {
    if (!prefs) return;
    prevPrefs.current = prefs;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    savePrefs(next);
  };

  const emailInitial = profile?.email?.[0]?.toLowerCase() ?? 'm';
  const currentLevel = profile?.level ?? 'B2';

  return (
    <>
      <Topbar eyebrow="Account · profile" title="Profile" />

      <div className="scroll-y" style={{ flex: 1, padding: '28px 40px 40px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        {/* Main column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Profile header card */}
          <div className="card" style={{ padding: 24, display: 'flex', alignItems: 'flex-start', gap: 20 }}>
            <div style={{
              width: 76, height: 76, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, oklch(0.82 0.10 35), var(--coral-600))',
              display: 'grid', placeItems: 'center', color: 'white',
              fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 36,
              boxShadow: '0 0 0 4px var(--bg), 0 0 0 5px var(--line)'
            }}>{emailInitial}</div>
            <div style={{ flex: 1 }}>
              <h1 className="h-1" style={{ marginBottom: 4, fontSize: 32 }}>{profile?.email ?? '—'}</h1>
              {!editing ? (
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <span className="chip chip-mono">{currentLevel} · {levelLabels[currentLevel]}</span>
                  <span className="chip">en</span>
                </div>
              ) : (
                <div style={{ marginTop: 14 }}>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>CEFR Level</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {levels.map(l => (
                      <button key={l} className="chip chip-mono" style={{
                        height: 36, padding: '0 18px', fontSize: 13, cursor: 'pointer',
                        background: l === selectedLevel ? 'var(--ink)' : 'var(--bg-card)',
                        color: l === selectedLevel ? 'var(--ink-on-dark)' : 'var(--ink-2)',
                        borderColor: l === selectedLevel ? 'var(--ink)' : 'var(--line-2)',
                        border: '1px solid'
                      }} onClick={() => setSelectedLevel(l)}>{l}</button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button className="btn btn-coral" onClick={handleSave} disabled={saving}>
                      {saving ? <span className="spinner" /> : <Icon name="check" size={13} />}
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button className="btn btn-ghost" onClick={handleCancel} disabled={saving}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
            {!editing && (
              <button className="btn btn-ghost" onClick={() => setEditing(true)}>
                <Icon name="edit" size={13} /> Edit profile
              </button>
            )}
          </div>

          {/* Goals */}
          <section>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 className="h-2">Goals</h3>
              <button className="btn btn-ghost btn-sm">Manage</button>
            </div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {[
                { t: 'Work emails & meetings', d: 'Reports, async messages, calls', on: true },
                { t: 'Presentations & demos', d: 'Speaking with clarity under pressure', on: true },
                { t: 'Long-form writing', d: 'Docs, proposals, articles', on: false },
                { t: 'Casual conversation', d: 'Coffee chat, small talk', on: false },
              ].map((g, i, a) => (
                <div key={g.t} style={{
                  padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14,
                  borderBottom: i < a.length - 1 ? '1px solid var(--line)' : 'none'
                }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 5,
                    border: '1.5px solid ' + (g.on ? 'var(--ink)' : 'var(--line-2)'),
                    background: g.on ? 'var(--ink)' : 'transparent',
                    color: 'var(--ink-on-dark)', display: 'grid', placeItems: 'center'
                  }}>
                    {g.on && <Icon name="check" size={11} stroke={2.5} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{g.t}</div>
                    <div className="tiny">{g.d}</div>
                  </div>
                  {g.on && <span className="chip chip-coral" style={{ height: 22, fontSize: 11 }}>active</span>}
                </div>
              ))}
            </div>
          </section>

          {/* AI tutor preferences */}
          <section>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 className="h-2">AI tutor preferences</h3>
              <div style={{ height: 24, display: 'flex', alignItems: 'center' }}>
                {prefsSaveState === 'saving' && (
                  <span className="tiny" style={{ color: 'var(--ink-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="spinner" style={{ width: 12, height: 12 }} /> Saving…
                  </span>
                )}
                {prefsSaveState === 'saved' && (
                  <span className="tiny" style={{ color: 'var(--coral-600)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Icon name="check" size={12} /> Saved
                  </span>
                )}
                {prefsSaveState === 'error' && (
                  <span className="tiny" style={{ color: 'var(--coral-700)' }}>Failed to save — please retry.</span>
                )}
              </div>
            </div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>

              <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, alignItems: 'center', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>Feedback style</div>
                  <div className="tiny">How the AI frames corrections and encouragement.</div>
                </div>
                {prefs ? (
                  <Seg<FeedbackStyle>
                    options={[
                      { value: 'DIRECT', label: 'Direct' },
                      { value: 'ENCOURAGING', label: 'Encouraging' },
                      { value: 'ACADEMIC', label: 'Academic' },
                    ]}
                    value={prefs.feedbackStyle}
                    onChange={v => updatePref('feedbackStyle', v)}
                  />
                ) : <div className="spinner" style={{ width: 16, height: 16 }} />}
              </div>

              <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, alignItems: 'center', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>Explanation depth</div>
                  <div className="tiny">How much context the AI gives when explaining an error.</div>
                </div>
                {prefs ? (
                  <Seg<ExplanationDepth>
                    options={[
                      { value: 'BRIEF', label: 'Brief' },
                      { value: 'STANDARD', label: 'Standard' },
                      { value: 'DEEP_DIVE', label: 'Deep dive' },
                    ]}
                    value={prefs.explanationDepth}
                    onChange={v => updatePref('explanationDepth', v)}
                  />
                ) : <div className="spinner" style={{ width: 16, height: 16 }} />}
              </div>

              <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, alignItems: 'center', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>Hint behaviour</div>
                  <div className="tiny">What happens when you ask the AI for a hint during an exercise.</div>
                </div>
                {prefs ? (
                  <Seg<HintBehaviour>
                    options={[
                      { value: 'OFF', label: 'Off' },
                      { value: 'NUDGE', label: 'Nudge' },
                      { value: 'SHOW_ANSWER', label: 'Show answer' },
                    ]}
                    value={prefs.hintBehaviour}
                    onChange={v => updatePref('hintBehaviour', v)}
                  />
                ) : <div className="spinner" style={{ width: 16, height: 16 }} />}
              </div>

              <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>Daily exercise count</div>
                  <div className="tiny">Target number of exercises per practice session.</div>
                </div>
                {prefs ? (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {exerciseCounts.map(c => (
                      <button key={c} className="chip chip-mono" style={{
                        height: 34, padding: '0 14px', fontSize: 13, cursor: 'pointer',
                        background: c === prefs.dailyExerciseCount ? 'var(--ink)' : 'var(--bg-card)',
                        color: c === prefs.dailyExerciseCount ? 'var(--ink-on-dark)' : 'var(--ink-2)',
                        borderColor: c === prefs.dailyExerciseCount ? 'var(--ink)' : 'var(--line-2)',
                        border: '1px solid'
                      }} onClick={() => updatePref('dailyExerciseCount', c)}>{c}</button>
                    ))}
                  </div>
                ) : <div className="spinner" style={{ width: 16, height: 16 }} />}
              </div>

            </div>
          </section>
        </div>

        {/* Right rail */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 20 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>All-time</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div style={{ fontFamily: 'var(--serif)', fontSize: 30, lineHeight: 1 }}>
                  {totalAnswered ?? '—'}
                </div>
                <div className="tiny" style={{ marginTop: 4 }}>exercises completed</div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Level progression</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {levels.map(l => {
                const idx = levels.indexOf(l);
                const curIdx = levels.indexOf(currentLevel);
                const done = idx < curIdx;
                const current = l === currentLevel;
                return (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="mono" style={{ fontSize: 12, fontWeight: 600, width: 26, color: current ? 'var(--coral-600)' : (done ? 'var(--ink)' : 'var(--ink-4)') }}>{l}</span>
                    <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--bg-sunken)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: done ? '100%' : (current ? '64%' : '0%'),
                        background: current ? 'var(--coral-500)' : 'var(--ink)'
                      }} />
                    </div>
                    {current && <span className="tiny mono" style={{ color: 'var(--coral-600)' }}>64%</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {weakSpots.length > 0 && (
            <div className="card" style={{ padding: 20 }}>
              <div className="eyebrow" style={{ marginBottom: 14 }}>Top weak spots</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {weakSpots.map(ws => (
                  <div key={ws.tag} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="mono" style={{ fontSize: 11 }}>{ws.tag}</span>
                    <span className="tiny mono">{ws.errorCount}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
