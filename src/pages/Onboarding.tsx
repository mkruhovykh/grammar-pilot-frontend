import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import type { CefrLevel } from '../api/types';

const levels: { code: CefrLevel; name: string; desc: string }[] = [
  { code: 'A1', name: 'Beginner', desc: 'I can introduce myself and use simple phrases.' },
  { code: 'A2', name: 'Elementary', desc: 'I can handle short, routine exchanges.' },
  { code: 'B1', name: 'Intermediate', desc: 'I can describe experiences and plans.' },
  { code: 'B2', name: 'Upper', desc: 'I can argue a point in detail in my field.' },
  { code: 'C1', name: 'Advanced', desc: 'I express ideas fluently and almost effortlessly.' },
  { code: 'C2', name: 'Mastery', desc: 'I understand virtually everything with ease.' },
];

const goals = [
  { id: 'work', t: 'Work emails & meetings', d: 'Reports, calls, async messages' },
  { id: 'present', t: 'Presentations & demos', d: 'Speaking with clarity under pressure' },
  { id: 'writing', t: 'Long-form writing', d: 'Docs, proposals, articles' },
  { id: 'speak', t: 'Casual conversation', d: 'Coffee chat, small talk' },
  { id: 'tests', t: 'Test prep (IELTS/TOEFL)', d: 'Targeted exam practice' },
];

const sections = [
  {
    icon: 'home',
    label: 'Today',
    path: '/',
    color: 'var(--coral-500)',
    title: 'Your daily dashboard',
    desc: "See today's recommended session based on your weakest grammar patterns. Start practicing in one click.",
  },
  {
    icon: 'sparkle',
    label: 'Practice',
    path: '/generate',
    color: 'var(--green-500)',
    title: 'Generate a session',
    desc: 'Pick a topic, grammar focus, or let the AI choose. Configure exercise type, level, and count.',
  },
  {
    icon: 'target',
    label: 'Weak spots',
    path: '/weak-spots',
    color: '#6366f1',
    title: 'Track your mistakes',
    desc: 'Visual bubble chart and radar of every grammar tag you have missed. The AI prioritises these in new sessions.',
  },
  {
    icon: 'grid',
    label: 'Library',
    path: '/library',
    color: '#f59e0b',
    title: 'Saved exercises',
    desc: 'All exercises you have bookmarked for later review — grouped by topic and grammar tag.',
  },
  {
    icon: 'history',
    label: 'History',
    path: '/history',
    color: 'var(--ink-3)',
    title: 'Session history',
    desc: 'Browse every past session, see scores and the mistakes you made. Click any session to review it.',
  },
];

const TOTAL_STEPS = 3;
const STEP_LABELS = ['Level', 'Goals', 'App tour'];

export function Onboarding() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isTourOnly = searchParams.get('tour') === 'true';
  const [step, setStep] = useState(isTourOnly ? 3 : 1);
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>('B2');
  const [selectedGoals, setSelectedGoals] = useState<Set<string>>(new Set(['work', 'present']));
  const [activeSection, setActiveSection] = useState(0);

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const finish = () => {
    localStorage.setItem('gp_onboarded', '1');
    navigate('/');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '440px 1fr', height: '100vh' }}>
      {/* Left hero panel */}
      <div style={{
        background: 'var(--ink)', color: 'var(--ink-on-dark)',
        padding: '40px 36px', display: 'flex', flexDirection: 'column',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark" style={{ background: 'var(--coral-500)', boxShadow: 'none' }}>
            <span style={{ position: 'relative', zIndex: 1 }}>g</span>
          </div>
          <div className="brand-name">Grammar <span className="it">Pilot</span></div>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <div className="eyebrow" style={{ color: 'rgba(246,243,238,0.5)', marginBottom: 14 }}>
            Step {step} of {TOTAL_STEPS} · {STEP_LABELS[step - 1]}
          </div>

          {step === 1 && (
            <>
              <h1 style={{
                fontFamily: 'var(--serif)', fontSize: 52, lineHeight: 1.02,
                letterSpacing: '-0.02em', margin: 0, color: 'var(--ink-on-dark)', fontWeight: 400
              }}>
                Your AI co-pilot for <span style={{ fontStyle: 'italic', color: 'var(--coral-400)' }}>English at work.</span>
              </h1>
              <p style={{
                marginTop: 20, fontSize: 14.5, lineHeight: 1.6,
                color: 'rgba(246,243,238,0.65)', maxWidth: 360
              }}>
                We watch where you stumble — articles, tenses, prepositions — and the AI builds exercises that hit those exact spots.
              </p>
              <div style={{ marginTop: 28, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[selectedLevel, 'CEFR-aligned', 'AI-personalised', '4 exercise types'].map(t => (
                  <span key={t} className="chip" style={{
                    background: 'rgba(246,243,238,0.08)', borderColor: 'rgba(246,243,238,0.15)',
                    color: 'rgba(246,243,238,0.8)'
                  }}>{t}</span>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1 style={{
                fontFamily: 'var(--serif)', fontSize: 48, lineHeight: 1.04,
                letterSpacing: '-0.02em', margin: 0, color: 'var(--ink-on-dark)', fontWeight: 400
              }}>
                What do you actually <span style={{ fontStyle: 'italic', color: 'var(--coral-400)' }}>need</span> English for?
              </h1>
              <p style={{
                marginTop: 20, fontSize: 14.5, lineHeight: 1.6,
                color: 'rgba(246,243,238,0.65)', maxWidth: 360
              }}>
                We'll bias generated exercises toward your real-world contexts. You can update this anytime in Settings.
              </p>
              <div style={{ marginTop: 28, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[...selectedGoals].slice(0, 3).map(id => {
                  const g = goals.find(x => x.id === id);
                  return g ? (
                    <span key={id} className="chip" style={{
                      background: 'rgba(246,243,238,0.08)', borderColor: 'rgba(246,243,238,0.15)',
                      color: 'rgba(246,243,238,0.8)'
                    }}>{g.t}</span>
                  ) : null;
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h1 style={{
                fontFamily: 'var(--serif)', fontSize: 48, lineHeight: 1.04,
                letterSpacing: '-0.02em', margin: 0, color: 'var(--ink-on-dark)', fontWeight: 400
              }}>
                Here's what <span style={{ fontStyle: 'italic', color: 'var(--coral-400)' }}>every section</span> does.
              </h1>
              <p style={{
                marginTop: 20, fontSize: 14.5, lineHeight: 1.6,
                color: 'rgba(246,243,238,0.65)', maxWidth: 360
              }}>
                You'll find these in the left sidebar. Click any card on the right to learn more.
              </p>
              <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {sections.map((s, i) => (
                  <button key={s.path} onClick={() => setActiveSection(i)} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    background: i === activeSection ? 'rgba(246,243,238,0.1)' : 'transparent',
                    border: '1px solid ' + (i === activeSection ? 'rgba(246,243,238,0.2)' : 'transparent'),
                    borderRadius: 10, padding: '9px 12px', cursor: 'pointer',
                    color: i === activeSection ? 'var(--ink-on-dark)' : 'rgba(246,243,238,0.55)',
                    textAlign: 'left', transition: 'all 0.15s',
                  }}>
                    <span style={{
                      width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                      background: i === activeSection ? s.color : 'rgba(246,243,238,0.08)',
                      display: 'grid', placeItems: 'center',
                      color: i === activeSection ? '#fff' : 'rgba(246,243,238,0.5)',
                      transition: 'all 0.15s',
                    }}>
                      <Icon name={s.icon} size={13} />
                    </span>
                    <span style={{ fontSize: 13.5, fontWeight: i === activeSection ? 600 : 400 }}>{s.label}</span>
                    {i === activeSection && (
                      <span style={{ marginLeft: 'auto', color: 'var(--coral-400)' }}>
                        <Icon name="arrow" size={12} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Decorative circles */}
        <div style={{
          position: 'absolute', right: -120, top: -60, width: 240, height: 240,
          borderRadius: '50%', border: '1px solid var(--coral-500)', opacity: 0.4,
        }} />
        <div style={{
          position: 'absolute', right: -180, top: -100, width: 320, height: 320,
          borderRadius: '50%', border: '1px solid var(--coral-500)', opacity: 0.2,
        }} />
      </div>

      {/* Right content panel */}
      <div style={{ padding: '54px 56px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 36 }}>
        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {[1, 2, 3].map(n => (
            <div key={n} style={{ display: 'contents' }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%',
                background: n <= step ? 'var(--ink)' : 'var(--bg-sunken)',
                color: n <= step ? 'var(--ink-on-dark)' : 'var(--ink-3)',
                display: 'grid', placeItems: 'center',
                fontSize: 12, fontWeight: 600, fontFamily: 'var(--mono)',
                transition: 'all 0.2s',
              }}>{n <= step - 1 ? <Icon name="check" size={11} stroke={2.5} /> : n}</div>
              {n < 3 && <div style={{
                flex: 1, maxWidth: 60, height: 1,
                background: n < step ? 'var(--ink)' : 'var(--line-2)',
                transition: 'background 0.3s',
              }} />}
            </div>
          ))}
          <span className="muted tiny" style={{ marginLeft: 8 }}>
            {STEP_LABELS[step - 1]}
          </span>
        </div>

        {/* Step 1: Level */}
        {step === 1 && (
          <div>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Question 1</div>
            <h2 className="h-1" style={{ marginBottom: 6 }}>
              What's your <span className="it">level</span> right now?
            </h2>
            <div className="body" style={{ marginBottom: 22, maxWidth: 480 }}>
              We use CEFR. Pick what feels honest — you can change it any time, and the AI will recalibrate after 5 sessions anyway.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {levels.map(l => (
                <div key={l.code} className="card" style={{
                  padding: '14px 16px', cursor: 'pointer', position: 'relative',
                  borderColor: l.code === selectedLevel ? 'var(--ink)' : 'var(--line)',
                  borderWidth: l.code === selectedLevel ? 1.5 : 1,
                  background: l.code === selectedLevel ? 'var(--bg-elev)' : 'var(--bg-card)',
                }} onClick={() => setSelectedLevel(l.code)}>
                  {l.code === selectedLevel && (
                    <span style={{ position: 'absolute', top: 12, right: 12, color: 'var(--coral-600)' }}>
                      <Icon name="check" size={14} stroke={2.2} />
                    </span>
                  )}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4, paddingRight: 18, whiteSpace: 'nowrap' }}>
                    <span className="mono" style={{
                      fontSize: 13, fontWeight: 600,
                      color: l.code === selectedLevel ? 'var(--coral-600)' : 'var(--ink)'
                    }}>{l.code}</span>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</span>
                  </div>
                  <div className="tiny" style={{ lineHeight: 1.45 }}>{l.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Goals */}
        {step === 2 && (
          <div>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Question 2</div>
            <h2 className="h-1" style={{ marginBottom: 6 }}>
              What do you actually <span className="it">need</span> English for?
            </h2>
            <div className="body" style={{ marginBottom: 22, maxWidth: 480 }}>
              Pick a few. We'll bias generated exercises toward your real-world contexts.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {goals.map(g => {
                const on = selectedGoals.has(g.id);
                return (
                  <div key={g.id} className="card" style={{
                    padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer',
                    borderColor: on ? 'var(--ink)' : 'var(--line)',
                    background: on ? 'var(--bg-elev)' : 'var(--bg-card)',
                  }} onClick={() => toggleGoal(g.id)}>
                    <div style={{
                      width: 18, height: 18, borderRadius: 5,
                      border: '1.5px solid ' + (on ? 'var(--ink)' : 'var(--line-2)'),
                      background: on ? 'var(--ink)' : 'transparent',
                      color: 'var(--ink-on-dark)', display: 'grid', placeItems: 'center', flexShrink: 0
                    }}>
                      {on && <Icon name="check" size={12} stroke={2.5} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{g.t}</div>
                      <div className="tiny">{g.d}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: App Tour */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>App tour</div>
              <h2 className="h-1" style={{ marginBottom: 6 }}>
                Here's your <span className="it">navigation guide.</span>
              </h2>
              <div className="body" style={{ marginBottom: 24, maxWidth: 520 }}>
                You'll find these five sections in the left sidebar. Click each card to explore what it does.
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sections.map((s, i) => (
                <div key={s.path}
                  className="card"
                  onClick={() => setActiveSection(i)}
                  style={{
                    padding: '16px 18px',
                    cursor: 'pointer',
                    borderColor: i === activeSection ? 'var(--ink)' : 'var(--line)',
                    borderWidth: i === activeSection ? 1.5 : 1,
                    background: i === activeSection ? 'var(--bg-elev)' : 'var(--bg-card)',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: i === activeSection ? s.color : 'var(--bg-sunken)',
                      display: 'grid', placeItems: 'center',
                      color: i === activeSection ? '#fff' : 'var(--ink-3)',
                      transition: 'all 0.2s',
                    }}>
                      <Icon name={s.icon} size={15} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{s.title}</span>
                        <span className="chip" style={{ fontSize: 10, padding: '2px 7px' }}>
                          {s.label}
                        </span>
                      </div>
                      {i === activeSection && (
                        <div className="tiny" style={{ marginTop: 4, lineHeight: 1.55, color: 'var(--ink-2)' }}>
                          {s.desc}
                        </div>
                      )}
                    </div>
                    {i === activeSection ? (
                      <Icon name="check" size={14} stroke={2.2} />
                    ) : (
                      <span style={{ color: 'var(--ink-3)' }}><Icon name="arrow" size={13} /></span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="card" style={{
              padding: '14px 18px', background: 'var(--bg-sunken)',
              border: '1px dashed var(--line-2)', marginTop: 4,
            }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 18, lineHeight: 1, marginTop: 1 }}>💡</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Quick start tip</div>
                  <div className="tiny" style={{ lineHeight: 1.6, color: 'var(--ink-2)' }}>
                    Start with <strong>Today</strong> on your first session — the AI will recommend a focused 8-minute exercise set. After a few sessions, check <strong>Weak spots</strong> to see your patterns.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 4 }}>
          {step > 1 && (
            <button className="btn btn-ghost btn-lg" onClick={() => isTourOnly ? navigate('/') : setStep(s => s - 1)}>
              <Icon name="arrow" size={14} style={{ transform: 'rotate(180deg)' }} /> Back
            </button>
          )}
          <div style={{ flex: 1 }} />
          {step < TOTAL_STEPS ? (
            <button className="btn btn-coral btn-lg" onClick={() => setStep(s => s + 1)}>
              Continue <Icon name="arrow" size={14} />
            </button>
          ) : (
            <button className="btn btn-coral btn-lg" onClick={finish}>
              Start practising <Icon name="play" size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
