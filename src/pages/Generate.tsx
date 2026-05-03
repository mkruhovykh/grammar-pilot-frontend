import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { ExerciseTypeIcon } from '../components/ExerciseTypeIcon';
import { Icon } from '../components/Icon';
import { useSession } from '../hooks/useSession';
import { api } from '../api/client';
import type { CefrLevel, ExerciseType, SessionMode } from '../api/types';

const exerciseTypes: { id: ExerciseType; label: string; desc: string }[] = [
  { id: 'FILL_IN_THE_BLANK', label: 'Fill the blank', desc: 'One missing word — usually grammar.' },
  { id: 'FIX_THE_ERROR', label: 'Fix the error', desc: 'Find and correct mistakes in a sentence.' },
  { id: 'TRANSLATE', label: 'Translate', desc: 'Render a sentence from your L1.' },
  { id: 'REPHRASE', label: 'Rephrase', desc: 'Same meaning, different structure.' },
];

const grammarSuggestions = ['Past Simple', 'Present Perfect', 'Conditionals', 'Passive Voice', 'Modal verbs'];
const scenarioSuggestions = ['Cancelling a meeting', 'Giving feedback', 'Status update email', 'Declining a request politely'];

const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const exerciseCounts = [3, 6, 9, 12];

export function Generate() {
  const navigate = useNavigate();
  const session = useSession();
  const [sourceMode, setSourceMode] = useState<'topic' | 'weak'>('topic');
  const [sessionMode, setSessionMode] = useState<SessionMode>('GRAMMAR');

  useEffect(() => {
    api.users.me().then(profile => setLevel(profile.level)).catch(() => {});
  }, []);
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<CefrLevel>('B2');
  const [type, setType] = useState<ExerciseType>('FIX_THE_ERROR');
  const [count, setCount] = useState(6);
  const [loading, setLoading] = useState(false);

  const resolveTopicForWeakSpots = async (): Promise<string> => {
    const spots = await api.users.weakSpots(1);
    return spots.length > 0
      ? spots[0].tag.replace(/_/g, ' ')
      : 'general grammar';
  };

  const handleGenerate = async () => {
    setLoading(true);
    const resolvedTopic = sourceMode === 'topic'
      ? topic
      : await resolveTopicForWeakSpots();
    const ok = await session.startSession({
      topic: resolvedTopic,
      level,
      type,
      count,
      sessionMode,
    });
    setLoading(false);
    if (ok) navigate('/exercise');
  };

  const estimatedMinutes = Math.ceil(count * 1.3);

  return (
    <>
      <Topbar eyebrow="Practice · new session" title="Generate a session" />

      <div className="scroll-y" style={{ flex: 1, padding: '28px 40px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div>
            <h1 className="h-1" style={{ marginBottom: 8 }}>
              What do you want to <span className="it">practice</span>?
            </h1>
            <p className="body" style={{ maxWidth: 560 }}>
              Pick a topic, level, and exercise type. The AI tutor writes exercises from scratch — no question bank.
              Or skip the topic and let it target your weakest pattern instead.
            </p>
          </div>

          {/* Session mode: Grammar vs Scenario */}
          <div>
            <label className="eyebrow" style={{ display: 'block', marginBottom: 10 }}>Practice type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="card" style={{
                padding: 14, cursor: 'pointer',
                borderColor: sessionMode === 'GRAMMAR' ? 'var(--ink)' : 'var(--line)',
                borderWidth: sessionMode === 'GRAMMAR' ? 1.5 : 1,
                background: sessionMode === 'GRAMMAR' ? 'var(--bg-elev)' : 'var(--bg-card)',
              }} onClick={() => setSessionMode('GRAMMAR')}>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>Grammar</div>
                <div className="tiny" style={{ lineHeight: 1.4 }}>Practice a specific grammar rule — tenses, conditionals, passive voice and more.</div>
              </div>
              <div className="card" style={{
                padding: 14, cursor: 'pointer',
                borderColor: sessionMode === 'SCENARIO' ? 'var(--ink)' : 'var(--line)',
                borderWidth: sessionMode === 'SCENARIO' ? 1.5 : 1,
                background: sessionMode === 'SCENARIO' ? 'var(--bg-elev)' : 'var(--bg-card)',
              }} onClick={() => setSessionMode('SCENARIO')}>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>Real-world scenario</div>
                <div className="tiny" style={{ lineHeight: 1.4 }}>Practice English in a specific situation — cancel a meeting, write an update, give feedback.</div>
              </div>
            </div>
          </div>

          {/* Source mode */}
          <div className="seg" style={{ alignSelf: 'flex-start' }}>
            <button className={'seg-item' + (sourceMode === 'topic' ? ' active' : '')} onClick={() => setSourceMode('topic')}>
              {sessionMode === 'GRAMMAR' ? 'By grammar topic' : 'By scenario'}
            </button>
            <button className={'seg-item' + (sourceMode === 'weak' ? ' active' : '')} onClick={() => setSourceMode('weak')}>
              <Icon name="target" size={11} style={{ marginRight: 5 }} />
              Target weak spots
            </button>
          </div>

          {/* Topic/scenario input */}
          {sourceMode === 'topic' && (
            <div>
              <label className="eyebrow" style={{ display: 'block', marginBottom: 8 }}>
                {sessionMode === 'GRAMMAR' ? 'Grammar topic' : 'Scenario'}
              </label>
              <textarea
                className="input"
                rows={2}
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder={sessionMode === 'GRAMMAR'
                  ? 'e.g. Past Simple, Conditionals, Modal verbs...'
                  : 'e.g. Cancelling a project meeting, Giving negative feedback politely...'}
                data-gramm="false"
                data-gramm_editor="false"
                data-enable-grammarly="false"
                style={{ fontSize: 15 }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                <span className="tiny" style={{ marginRight: 4, alignSelf: 'center' }}>Suggestions:</span>
                {(sessionMode === 'GRAMMAR' ? grammarSuggestions : scenarioSuggestions).map(t => (
                  <span key={t} className="chip" style={{ cursor: 'pointer', height: 24, fontSize: 11 }} onClick={() => setTopic(t)}>{t}</span>
                ))}
              </div>
            </div>
          )}

          {/* Level */}
          <div>
            <label className="eyebrow" style={{ display: 'block', marginBottom: 10 }}>Level</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {levels.map(l => (
                <button key={l} className="chip chip-mono" style={{
                  height: 36, padding: '0 18px', fontSize: 13, cursor: 'pointer',
                  background: l === level ? 'var(--ink)' : 'var(--bg-card)',
                  color: l === level ? 'var(--ink-on-dark)' : 'var(--ink-2)',
                  borderColor: l === level ? 'var(--ink)' : 'var(--line-2)',
                  border: '1px solid'
                }} onClick={() => setLevel(l)}>{l}</button>
              ))}
            </div>
          </div>

          {/* Exercise type */}
          <div>
            <label className="eyebrow" style={{ display: 'block', marginBottom: 10 }}>Exercise type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {exerciseTypes.map(t => (
                <div key={t.id} className="card" style={{
                  padding: 14, cursor: 'pointer', display: 'flex', gap: 12,
                  borderColor: t.id === type ? 'var(--ink)' : 'var(--line)',
                  borderWidth: t.id === type ? 1.5 : 1,
                  background: t.id === type ? 'var(--bg-elev)' : 'var(--bg-card)',
                }} onClick={() => setType(t.id)}>
                  <ExerciseTypeIcon type={t.id} size={16} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 2 }}>{t.label}</div>
                    <div className="tiny" style={{ lineHeight: 1.4 }}>{t.desc}</div>
                  </div>
                  {t.id === type && <span style={{ color: 'var(--coral-600)' }}><Icon name="check" size={15} stroke={2.4} /></span>}
                </div>
              ))}
            </div>
          </div>

          {/* Exercise count */}
          <div>
            <label className="eyebrow" style={{ display: 'block', marginBottom: 10 }}>Exercises per session</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {exerciseCounts.map(c => (
                <button key={c} className="chip chip-mono" style={{
                  height: 36, padding: '0 18px', fontSize: 13, cursor: 'pointer',
                  background: c === count ? 'var(--ink)' : 'var(--bg-card)',
                  color: c === count ? 'var(--ink-on-dark)' : 'var(--ink-2)',
                  borderColor: c === count ? 'var(--ink)' : 'var(--line-2)',
                  border: '1px solid'
                }} onClick={() => setCount(c)}>{c}</button>
              ))}
            </div>
          </div>

          {session.error && (
            <div style={{
              padding: '10px 14px', borderRadius: 8,
              background: 'var(--coral-50, #fff1f0)', border: '1px solid var(--coral-200, #ffb3a7)',
              color: 'var(--coral-700, #c0392b)', fontSize: 13,
            }}>
              {session.error}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
            <span className="tiny">{count} exercises · ~{estimatedMinutes} min</span>
            <div style={{ flex: 1 }} />
            <button className="btn btn-ghost" onClick={() => navigate('/')}>Cancel</button>
            <button
              className="btn btn-coral btn-lg"
              onClick={handleGenerate}
              disabled={loading || (sourceMode === 'topic' && !topic.trim())}
              style={{ opacity: loading || (sourceMode === 'topic' && !topic.trim()) ? 0.6 : 1 }}
            >
              {loading ? <span className="spinner" /> : <Icon name="sparkle" size={13} />}
              {loading ? 'Generating...' : 'Start session'}
            </button>
          </div>
        </div>

      </div>
    </>
  );
}
