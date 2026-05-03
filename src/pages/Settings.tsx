import { useEffect, useRef, useState } from 'react';
import { Topbar } from '../components/Topbar';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { ExplanationDepth, FeedbackStyle, HintBehaviour, UserPreferencesDto } from '../api/types';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

function Seg<T extends string>({
  options,
  value,
  onChange,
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

export function Settings() {
  const [prefs, setPrefs] = useState<UserPreferencesDto | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPrefs = useRef<UserPreferencesDto | null>(null);

  useEffect(() => {
    api.users.getPreferences().then(setPrefs).catch(() => {});
  }, []);

  const save = (next: UserPreferencesDto) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveState('saving');
    saveTimer.current = setTimeout(async () => {
      try {
        await api.users.updatePreferences(next);
        setSaveState('saved');
        setTimeout(() => setSaveState('idle'), 2000);
      } catch {
        setPrefs(prevPrefs.current);
        setSaveState('error');
        setTimeout(() => setSaveState('idle'), 3000);
      }
    }, 400);
  };

  const update = <K extends keyof UserPreferencesDto>(key: K, value: UserPreferencesDto[K]) => {
    if (!prefs) return;
    prevPrefs.current = prefs;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    save(next);
  };

  return (
    <>
      <Topbar eyebrow="Account · preferences" title="Settings" />

      <div className="scroll-y" style={{ flex: 1, padding: '28px 40px 40px' }}>
        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 32 }}>

          {/* Status indicator */}
          <div style={{ height: 24, display: 'flex', alignItems: 'center' }}>
            {saveState === 'saving' && (
              <span className="tiny" style={{ color: 'var(--ink-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="spinner" style={{ width: 12, height: 12 }} /> Saving…
              </span>
            )}
            {saveState === 'saved' && (
              <span className="tiny" style={{ color: 'var(--coral-600)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="check" size={12} /> Saved
              </span>
            )}
            {saveState === 'error' && (
              <span className="tiny" style={{ color: 'var(--coral-700)' }}>Failed to save — please retry.</span>
            )}
          </div>

          {/* AI tutor preferences */}
          <section>
            <h3 className="h-2" style={{ marginBottom: 16 }}>AI tutor preferences</h3>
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
                    onChange={v => update('feedbackStyle', v)}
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
                    onChange={v => update('explanationDepth', v)}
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
                    onChange={v => update('hintBehaviour', v)}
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
                      }} onClick={() => update('dailyExerciseCount', c)}>{c}</button>
                    ))}
                  </div>
                ) : <div className="spinner" style={{ width: 16, height: 16 }} />}
              </div>

            </div>
          </section>

          {/* Account */}
          <section>
            <h3 className="h-2" style={{ marginBottom: 16 }}>Account</h3>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>Language</div>
                  <div className="tiny">Interface and exercise language.</div>
                </div>
                <span className="chip chip-mono">English</span>
              </div>
              <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>Theme</div>
                  <div className="tiny">Light, dark, or system default.</div>
                </div>
                <span className="chip chip-mono">System</span>
              </div>
            </div>
          </section>

        </div>
      </div>
    </>
  );
}
