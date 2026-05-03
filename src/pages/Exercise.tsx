import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { TutorChat } from '../components/TutorChat';
import { ExerciseTypeIcon, typeLabel } from '../components/ExerciseTypeIcon';
import { useSession } from '../hooks/useSession';
import type { ExerciseDto, ExerciseType } from '../api/types';

type ConversationLine =
  | { kind: 'msg'; role: 'partner' | 'you'; text: string }
  | { kind: 'cue' }
  | { kind: 'placeholder'; step: number };

function extractPartnerLine(text: string): string {
  const first = text.split('\n')[0] ?? '';
  return first.startsWith('Partner: ') ? first.slice('Partner: '.length) : first;
}

function buildConversationLines(
  current: ExerciseDto,
  allExercises: ExerciseDto[],
  answers: Record<string, string>,
): ConversationLine[] {
  if (current.type === 'BRANCHING_DIALOGUE' && current.dialogueId != null && current.stepIndex != null) {
    const dialogueId = current.dialogueId;
    const currentStep = current.stepIndex;
    const siblings = allExercises
      .filter(e => e.type === 'BRANCHING_DIALOGUE'
        && e.dialogueId === dialogueId
        && e.stepIndex != null
        && e.stepIndex < currentStep)
      .sort((a, b) => (a.stepIndex ?? 0) - (b.stepIndex ?? 0));
    const lines: ConversationLine[] = [];
    for (const sib of siblings) {
      lines.push({ kind: 'msg', role: 'partner', text: extractPartnerLine(sib.text) });
      const reply = answers[sib.id]?.trim() ?? '';
      if (reply) {
        lines.push({ kind: 'msg', role: 'you', text: reply });
      } else {
        lines.push({ kind: 'placeholder', step: sib.stepIndex ?? 0 });
      }
    }
    lines.push({ kind: 'msg', role: 'partner', text: extractPartnerLine(current.text) });
    lines.push({ kind: 'cue' });
    return lines;
  }
  // DIALOGUE_TURN single-shot: parse the stored multi-line text.
  const out: ConversationLine[] = [];
  for (const raw of current.text.split('\n')) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (/^You:\s*$/.test(trimmed)) {
      out.push({ kind: 'cue' });
    } else if (trimmed.startsWith('Partner:')) {
      out.push({ kind: 'msg', role: 'partner', text: trimmed.replace(/^Partner:\s*/, '') });
    } else if (trimmed.startsWith('You:')) {
      out.push({ kind: 'msg', role: 'you', text: trimmed.replace(/^You:\s*/, '') });
    }
  }
  return out;
}

const TUTOR_INTROS: Record<ExerciseType, string> = {
  FIX_THE_ERROR: 'Find the grammatical mistake in the sentence and rewrite it correctly. Leave everything else unchanged. Ask me if you get stuck.',
  FILL_IN_THE_BLANK: 'Think about the grammar rule that applies here — tense, article, preposition, or word form. Ask me if you need a nudge.',
  TRANSLATE: 'Focus on natural English — avoid word-for-word translation. Ask me about anything tricky.',
  REPHRASE: 'Keep the same meaning but use different words or sentence structure. Ask me if you want a hint.',
  DIALOGUE_TURN: 'Think about what the partner just said and what you need to communicate. Aim for a natural, register-appropriate reply. Ask me if you get stuck.',
  BRANCHING_DIALOGUE: 'Continue the conversation naturally. The exchange unfolds across several turns — keep tone and intent consistent.',
  PHRASE_BANK_APPLY: 'Pick the phrase from the bank that fits the situation, or paraphrase it. Exact wording is not required.',
  OPEN_PRODUCTION: 'Say what you would actually say in this moment — 1 to 3 sentences. Focus on what fits the situation.',
};

function tutorIntroFor(t: ExerciseType): string {
  return TUTOR_INTROS[t] ?? TUTOR_INTROS.FIX_THE_ERROR;
}

export function Exercise() {
  const navigate = useNavigate();
  const session = useSession();
  const [timer, setTimer] = useState(0);
  const [questionsCollapsed, setQuestionsCollapsed] = useState(false);
  const [tutorCollapsed, setTutorCollapsed] = useState(false);

  const exercise = session.currentExercise;
  const idx = session.currentIndex;
  const total = session.exercises.length;
  const isBatch = session.mode === 'batch';
  const isSingle = session.mode === 'single';

  useEffect(() => {
    if (!session.isActive && !session.starting) {
      navigate('/generate');
    }
  }, [session.isActive, session.starting, navigate]);

  useEffect(() => {
    setTimer(0);
    if (exercise?.type === 'FIX_THE_ERROR' && !session.answers[exercise.id]) {
      session.setAnswer(exercise.id, exercise.text);
    }
  }, [idx]);

  useEffect(() => {
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const answer = session.currentAnswer;

  const typeHints: Record<string, { sub: string; label: string; placeholder: string; hint: string }> = {
    FIX_THE_ERROR: {
      sub: 'Find the mistake in the sentence below and fix it directly in the input.',
      label: 'Corrected sentence',
      placeholder: 'Rewrite the entire sentence with the error fixed…',
      hint: 'The sentence is pre-filled — just correct the mistake and leave the rest as is.',
    },
    FILL_IN_THE_BLANK: {
      sub: 'Fill in the missing word or phrase.',
      label: 'Your answer',
      placeholder: 'Type the missing word or phrase…',
      hint: 'Write only what goes in the blank, not the full sentence.',
    },
    TRANSLATE: {
      sub: 'Translate the sentence into English.',
      label: 'Your translation',
      placeholder: 'Type your English translation…',
      hint: 'Aim for a natural, fluent sentence rather than a word-for-word copy.',
    },
    REPHRASE: {
      sub: 'Express the same idea using different words or structure.',
      label: 'Your rephrasing',
      placeholder: 'Rewrite the sentence in a different way…',
      hint: 'Keep the same meaning — change the structure, vocabulary, or both.',
    },
    DIALOGUE_TURN: {
      sub: 'Read the partner\'s lines and write your reply.',
      label: 'Your reply',
      placeholder: 'Type your reply in natural English…',
      hint: 'Match the politeness register of the situation. There are many acceptable answers.',
    },
    BRANCHING_DIALOGUE: {
      sub: 'Continue the dialogue with one natural reply.',
      label: 'Your reply',
      placeholder: 'Type your reply…',
      hint: 'The conversation continues across several turns — keep it consistent.',
    },
    PHRASE_BANK_APPLY: {
      sub: 'Use one of the suggested phrases (or a close variant) to handle the situation.',
      label: 'Your sentence',
      placeholder: 'Type one sentence that fits the situation…',
      hint: 'You can paraphrase a bank phrase — exact wording is not required.',
    },
    OPEN_PRODUCTION: {
      sub: 'Write what you would say in this situation.',
      label: 'Your answer',
      placeholder: 'Write 1–3 sentences in natural English…',
      hint: '1–3 sentences are usually enough. Focus on what fits the moment.',
    },
  };

  const hint = exercise ? (typeHints[exercise.type] ?? typeHints.FIX_THE_ERROR) : typeHints.FIX_THE_ERROR;

  const handleAnswerChange = (value: string) => {
    if (!exercise) return;
    session.setAnswer(exercise.id, value);
  };

  const handleNext = () => {
    session.goToExercise(idx + 1);
  };

  const handlePrev = () => {
    session.goToExercise(idx - 1);
  };

  const handleSubmitSession = async () => {
    const result = await session.submitSession();
    if (result) {
      navigate(`/sessions/${result.id}/review`);
    }
  };

  const handleSubmitSingle = async () => {
    const result = await session.submitSingle(answer);
    if (result) {
      navigate('/result');
    }
  };

  const handleExit = () => {
    session.exitSession();
    navigate('/');
  };

  if (!exercise) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <header className="topbar" style={{ paddingLeft: 24, paddingRight: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button className="btn btn-ghost btn-sm" onClick={handleExit}>
            <Icon name="x" size={14} /> Exit session
          </button>
          {isBatch && (
            <>
              <div style={{ height: 22, width: 1, background: 'var(--line)' }} />
              <span className="tiny mono">Question {idx + 1} / {total}</span>
            </>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="chip chip-mono" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {exercise.topic}
          </span>
          <span className="chip chip-coral chip-mono">{exercise.type.replace(/_/g, ' ')}</span>
          <span className="chip chip-mono">{exercise.level}</span>
          <span className="chip"><Icon name="clock" size={11} /> {formatTime(timer)}</span>
        </div>
      </header>

      <div style={{
        flex: 1, display: 'grid',
        gridTemplateColumns: [
          isBatch ? (questionsCollapsed ? '40px' : '260px') : null,
          'minmax(0,1fr)',
          tutorCollapsed ? '40px' : '380px',
        ].filter(Boolean).join(' '),
        minHeight: 0,
      }}>
        {isBatch && questionsCollapsed && (
          <aside style={{
            borderRight: '1px solid var(--line)', background: 'var(--bg-elev)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '12px 0', gap: 12,
          }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setQuestionsCollapsed(false)}
              title="Expand questions"
              style={{ padding: 6 }}
            >
              <Icon name="chevR" size={14} />
            </button>
            <span className="tiny mono" style={{
              writingMode: 'vertical-rl', transform: 'rotate(180deg)',
              color: 'var(--ink-3)', letterSpacing: '0.05em',
            }}>
              {idx + 1} / {total} · {session.totalAnswered} answered
            </span>
          </aside>
        )}
        {isBatch && !questionsCollapsed && (
          <aside className="scroll-y" style={{
            borderRight: '1px solid var(--line)', background: 'var(--bg-elev)',
            display: 'flex', flexDirection: 'column', minHeight: 0,
          }}>
            <div style={{
              padding: '12px 12px 12px 18px', borderBottom: '1px solid var(--line)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <div className="eyebrow">Questions</div>
                <span className="tiny mono" style={{ color: 'var(--ink-3)' }}>
                  {session.totalAnswered} / {total}
                </span>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setQuestionsCollapsed(true)}
                title="Collapse questions"
                style={{ padding: 6 }}
              >
                <Icon name="chevR" size={14} style={{ transform: 'rotate(180deg)' }} />
              </button>
            </div>
            <div style={{ padding: '8px 8px 16px', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {session.exercises.map((e, i) => {
                const answered = !!session.answers[e.id]?.trim();
                const isCurrent = i === idx;
                const preview = (e.text || '').replace(/\s+/g, ' ').trim().slice(0, 64);
                return (
                  <button
                    key={e.id}
                    onClick={() => session.goToExercise(i)}
                    style={{
                      textAlign: 'left', cursor: 'pointer',
                      display: 'grid', gridTemplateColumns: '22px auto 1fr 14px',
                      alignItems: 'center', gap: 8,
                      padding: '8px 10px', borderRadius: 8,
                      border: '1px solid',
                      borderColor: isCurrent ? 'var(--coral-500)' : 'transparent',
                      background: isCurrent ? 'var(--bg)' : 'transparent',
                      color: 'inherit',
                    }}
                  >
                    <span className="tiny mono" style={{
                      color: isCurrent ? 'var(--coral-700)' : 'var(--ink-3)',
                      fontWeight: isCurrent ? 600 : 400,
                    }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <ExerciseTypeIcon type={e.type} size={12} />
                    <span style={{
                      fontSize: 12, lineHeight: 1.3,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      color: isCurrent ? 'var(--ink)' : 'var(--ink-2)',
                      fontWeight: isCurrent ? 600 : 400,
                    }}>
                      <span style={{ display: 'block' }}>{typeLabel(e.type)}</span>
                      <span className="tiny" style={{
                        color: 'var(--ink-3)', fontWeight: 400,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        display: 'block',
                      }}>
                        {preview || e.topic}
                      </span>
                    </span>
                    <span style={{
                      width: 14, height: 14, borderRadius: '50%',
                      display: 'grid', placeItems: 'center',
                      background: answered ? 'var(--green-100, #d6efd6)' : 'transparent',
                      border: answered ? 'none' : '1px dashed var(--line)',
                      color: 'var(--green-700, #2f7a3a)',
                    }}>
                      {answered ? <Icon name="check" size={9} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
        <div className="scroll-y" style={{ padding: '40px 56px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>
          {(() => {
            const instr = exercise.instruction || '';
            const firstNl = instr.indexOf('\n');
            const headline = firstNl >= 0 ? instr.slice(0, firstNl).trim() : instr;
            const rest = firstNl >= 0 ? instr.slice(firstNl + 1).trim() : '';
            return (
              <div>
                <h1 className="h-1" style={{ marginBottom: 6 }}>
                  {headline || (<>Spot the <span className="it">errors</span> and rewrite.</>)}
                </h1>
                <div className="body" style={{ maxWidth: 580 }}>{hint.sub}</div>
                {rest && (
                  <div className="card" style={{ marginTop: 14, padding: '14px 18px', whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.55 }}>
                    {rest}
                  </div>
                )}
              </div>
            );
          })()}

          {(exercise.type === 'DIALOGUE_TURN' || exercise.type === 'BRANCHING_DIALOGUE') ? (
            <div className="card" style={{
              padding: '20px 24px', background: 'var(--bg-elev)',
              borderLeft: '3px solid var(--coral-500)', borderRadius: '4px 14px 14px 4px',
              display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Conversation</div>
              {buildConversationLines(exercise, session.exercises, session.answers).map((line, i) => {
                if (line.kind === 'cue') {
                  return (
                    <div key={i} className="tiny mono" style={{ color: 'var(--ink-3)', marginTop: 6 }}>
                      You: <span style={{ fontStyle: 'italic' }}>(your reply below)</span>
                    </div>
                  );
                }
                if (line.kind === 'placeholder') {
                  return (
                    <div key={i} className="tiny mono" style={{ color: 'var(--ink-3)', fontStyle: 'italic' }}>
                      <span style={{ marginRight: 8 }}>You</span>(no reply yet — answer turn {line.step + 1} first)
                    </div>
                  );
                }
                const isPartner = line.role === 'partner';
                return (
                  <div key={i} style={{
                    fontFamily: 'var(--serif)', fontSize: 18, lineHeight: 1.45,
                    color: isPartner ? 'var(--ink)' : 'var(--ink-2)',
                  }}>
                    <span className="tiny mono" style={{ marginRight: 8, color: 'var(--ink-3)' }}>
                      {isPartner ? 'Partner' : 'You'}
                    </span>
                    {line.text}
                  </div>
                );
              })}
            </div>
          ) : exercise.type === 'PHRASE_BANK_APPLY' || exercise.type === 'OPEN_PRODUCTION' ? (
            <div className="card" style={{
              padding: '20px 24px', background: 'var(--bg-elev)',
              borderLeft: '3px solid var(--coral-500)', borderRadius: '4px 14px 14px 4px',
            }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>Situation</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 20, lineHeight: 1.45, color: 'var(--ink)' }}>
                {exercise.text}
              </div>
            </div>
          ) : (
            <div className="card" style={{
              padding: '24px 28px', background: 'var(--bg-elev)',
              borderLeft: '3px solid var(--coral-500)', borderRadius: '4px 14px 14px 4px',
            }}>
              <div className="eyebrow" style={{ marginBottom: 10 }}>Original</div>
              <div style={{
                fontFamily: 'var(--serif)', fontSize: 26, lineHeight: 1.4, letterSpacing: '-0.01em',
                color: 'var(--ink)'
              }}>
                "{exercise.text}"
              </div>
            </div>
          )}

          <div>
            <label className="eyebrow" style={{ display: 'block', marginBottom: 10 }}>{hint.label}</label>
            <textarea
              className="input"
              rows={3}
              value={answer}
              onChange={e => handleAnswerChange(e.target.value)}
              placeholder={hint.placeholder}
              style={{ fontSize: 16, fontFamily: 'var(--serif)', lineHeight: 1.5 }}
              data-gramm="false"
              data-gramm_editor="false"
              data-enable-grammarly="false"
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="info" size={12} style={{ color: 'var(--ink-3)', flexShrink: 0 }} />
                <span className="tiny" style={{ color: 'var(--ink-3)' }}>{hint.hint}</span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="tiny mono" style={{ color: 'var(--ink-3)' }}>{answer.length} / 2000</span>
                <button className="btn btn-ghost btn-sm" onClick={() => handleAnswerChange('')}>
                  <Icon name="refresh" size={12} /> Reset
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
            {isBatch && (
              <>
                <button className="btn btn-ghost" onClick={handlePrev} disabled={idx === 0}>
                  <Icon name="arrowL" size={13} /> Previous
                </button>
                <span className="tiny mono" style={{ color: 'var(--ink-3)' }}>
                  {session.totalAnswered} / {total} answered
                </span>
              </>
            )}
            <div style={{ flex: 1 }} />

            {isSingle && (
              <button
                className="btn btn-coral btn-lg"
                onClick={handleSubmitSingle}
                disabled={session.submitting || !answer.trim()}
                style={{ opacity: session.submitting || !answer.trim() ? 0.6 : 1 }}
              >
                {session.submitting ? <span className="spinner" /> : null}
                {session.submitting ? 'Checking...' : 'Check answer'} <Icon name="arrow" size={13} />
              </button>
            )}

            {isBatch && !session.isLastExercise && (
              <>
                <button
                  className="btn btn-ghost"
                  onClick={handleSubmitSession}
                  disabled={session.submitting || session.totalAnswered === 0}
                  style={{ opacity: session.totalAnswered === 0 ? 0.5 : 1 }}
                >
                  {session.submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Icon name="check" size={13} />}
                  {session.submitting ? 'Submitting…' : `Submit (${session.totalAnswered}/${total})`}
                </button>
                <button
                  className="btn btn-coral btn-lg"
                  onClick={handleNext}
                  disabled={!answer.trim()}
                  style={{ opacity: !answer.trim() ? 0.6 : 1 }}
                >
                  Next <Icon name="arrow" size={13} />
                </button>
              </>
            )}

            {isBatch && session.isLastExercise && (
              <button
                className="btn btn-coral btn-lg"
                onClick={handleSubmitSession}
                disabled={session.submitting || session.totalAnswered === 0}
                style={{ opacity: session.totalAnswered === 0 ? 0.6 : 1 }}
              >
                {session.submitting ? <span className="spinner" /> : <Icon name="check" size={13} />}
                {session.submitting ? 'Submitting…' : `Submit (${session.totalAnswered}/${total})`}
              </button>
            )}

          </div>
        </div>

        {tutorCollapsed ? (
          <aside style={{
            borderLeft: '1px solid var(--line)', background: 'var(--bg-elev)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '12px 0', gap: 12,
          }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setTutorCollapsed(false)}
              title="Expand AI tutor"
              style={{ padding: 6 }}
            >
              <Icon name="chevR" size={14} style={{ transform: 'rotate(180deg)' }} />
            </button>
            <div className="ai-avatar" style={{ width: 24, height: 24, fontSize: 13 }}>g</div>
            <span className="tiny mono" style={{
              writingMode: 'vertical-rl',
              color: 'var(--ink-3)', letterSpacing: '0.05em',
            }}>
              AI tutor
            </span>
          </aside>
        ) : (
          <aside style={{
            borderLeft: '1px solid var(--line)', background: 'var(--bg-elev)',
            display: 'flex', flexDirection: 'column', minHeight: 0
          }}>
            <div style={{
              padding: '16px 12px 16px 20px', borderBottom: '1px solid var(--line)',
              display: 'flex', alignItems: 'center', gap: 10
            }}>
              <div className="ai-avatar" style={{ width: 24, height: 24, fontSize: 13 }}>g</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>AI tutor</div>
                <div className="tiny" style={{ marginTop: 1 }}>here to nudge, not solve</div>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setTutorCollapsed(true)}
                title="Collapse AI tutor"
                style={{ padding: 6 }}
              >
                <Icon name="chevR" size={14} />
              </button>
            </div>

            <TutorChat
              exerciseId={exercise.id}
              introMessage={tutorIntroFor(exercise.type)}
            />
          </aside>
        )}
      </div>
    </>
  );
}
