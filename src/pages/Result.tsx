import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AiTutor } from '../components/AiTutor';
import { Icon } from '../components/Icon';
import { useSession } from '../hooks/useSession';
import type { CheckResultDto } from '../api/types';

type Segment = { text: string; className?: string };

function buildSegments(text: string, highlights: { fragment: string; className: string }[]): Segment[] {
  let segments: Segment[] = [{ text }];
  for (const { fragment, className } of highlights) {
    if (!fragment) continue;
    const next: Segment[] = [];
    for (const seg of segments) {
      if (seg.className) { next.push(seg); continue; }
      const idx = seg.text.toLowerCase().indexOf(fragment.toLowerCase());
      if (idx === -1) { next.push(seg); continue; }
      if (idx > 0) next.push({ text: seg.text.slice(0, idx) });
      next.push({ text: seg.text.slice(idx, idx + fragment.length), className });
      if (idx + fragment.length < seg.text.length) next.push({ text: seg.text.slice(idx + fragment.length) });
    }
    segments = next;
  }
  return segments;
}

function HighlightedText({ text, highlights }: { text: string; highlights: { fragment: string; className: string }[] }) {
  const segments = buildSegments(text, highlights);
  return (
    <>
      {segments.map((s, i) =>
        s.className ? <span key={i} className={s.className}>{s.text}</span> : s.text
      )}
    </>
  );
}

export function Result() {
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id: string }>();
  const session = useSession();

  // Cold visit to /result/:id (no in-memory session) — defer to the by-id review page.
  if (routeId && !session.isActive) {
    return <Navigate to={`/sessions/${routeId}/review`} replace />;
  }

  const isBatch = session.mode === 'batch';
  const isSingle = session.mode === 'single';

  const exercise = session.currentExercise;
  const answer = session.currentAnswer;

  const result: CheckResultDto | null = isBatch
    ? (session.currentResult?.feedback ?? null)
    : session.singleResult;

  if (!result || !exercise) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, flexDirection: 'column', gap: 16 }}>
        <div className="body">No result data available.</div>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>Go home</button>
      </div>
    );
  }

  const errorCount = result.errors.filter(e => e.fragment).length;
  const isCorrect = result.correct;
  const idx = session.currentIndex;
  const total = session.exercises.length;

  const handleFinish = () => {
    session.exitSession();
    navigate('/');
  };

  const sessionScore = session.sessionResult?.summary.score ?? 0;
  const sessionTotal = session.sessionResult?.summary.total ?? 0;
  const topGrammarTags = session.sessionResult?.summary.topGrammarTags ?? [];
  const durationSec = session.sessionResult?.summary.durationSec;

  // Build diff content for the two side-by-side cards
  let studentText: string;
  let correctText: string;
  let studentHighlights: { fragment: string; className: string }[] = [];
  let correctHighlights: { fragment: string; className: string }[] = [];

  if (exercise.type === 'FILL_IN_THE_BLANK') {
    const correction = result.errors[0]?.correction ?? answer;
    studentText = exercise.text.replace('___', answer ?? '___');
    correctText = isCorrect ? studentText : exercise.text.replace('___', correction);
    if (isCorrect) {
      studentHighlights = [{ fragment: answer ?? '', className: 'diff-add' }];
    } else {
      studentHighlights = [{ fragment: answer ?? '', className: 'diff-strike' }];
      correctHighlights = [{ fragment: correction, className: 'diff-add' }];
    }
  } else {
    studentText = answer ?? '';
    correctText = result.nativeVersion || (answer ?? '');
    if (!isCorrect) {
      studentHighlights = result.errors
        .filter(e => e.fragment)
        .map(e => ({ fragment: e.fragment, className: 'diff-strike' }));
      correctHighlights = result.errors
        .filter(e => e.correction)
        .map(e => ({ fragment: e.correction, className: 'diff-add' }));
    }
  }

  return (
    <>
      <header className="topbar" style={{ paddingLeft: 24, paddingRight: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button className="btn btn-ghost btn-sm" onClick={handleFinish}>
            <Icon name="arrowL" size={13} /> Back
          </button>
          <div style={{ height: 22, width: 1, background: 'var(--line)' }} />
          {isBatch ? (
            <>
              <div className="eyebrow">Session result · {sessionScore} / {sessionTotal} correct</div>
              <div style={{ height: 22, width: 1, background: 'var(--line)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {session.exercises.map((e, i) => {
                  const r = session.sessionResult?.items.find(x => x.exercise.id === e.id);
                  const correct = r?.feedback.correct ?? false;
                  return (
                    <button key={e.id} onClick={() => session.goToExercise(i)} style={{
                      width: i === idx ? 28 : 18, height: 4, borderRadius: 2, border: 'none', padding: 0,
                      cursor: 'pointer',
                      background: i === idx
                        ? 'var(--coral-500)'
                        : correct ? 'var(--green-700)' : 'var(--amber-700)'
                    }} />
                  );
                })}
                <span className="tiny mono" style={{ marginLeft: 8 }}>{idx + 1} / {total}</span>
              </div>
            </>
          ) : (
            <div className="eyebrow">Result</div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isBatch && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => session.goToExercise(idx - 1)} disabled={idx === 0}>
                <Icon name="arrowL" size={12} /> Prev
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => session.goToExercise(idx + 1)} disabled={idx >= total - 1}>
                Next <Icon name="arrow" size={12} />
              </button>
            </>
          )}
        </div>
      </header>

      <div className="scroll-y" style={{ flex: 1, padding: '32px 56px 40px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        {/* Session summary (batch only) */}
        {isBatch && session.sessionResult && (
          <div className="card" style={{
            padding: '20px 24px', background: 'var(--bg-elev)',
            display: 'flex', alignItems: 'center', gap: 24, justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Session score</div>
                <div style={{ fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1 }}>
                  {sessionScore} <span style={{ color: 'var(--ink-3)' }}>/ {sessionTotal}</span>
                  <span className="tiny mono" style={{ marginLeft: 10, color: 'var(--ink-3)' }}>
                    {sessionTotal > 0 ? Math.round((sessionScore / sessionTotal) * 100) : 0}%
                    {typeof durationSec === 'number' && ` · ${Math.floor(durationSec / 60)}m ${durationSec % 60}s`}
                  </span>
                </div>
              </div>
              {topGrammarTags.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="eyebrow">Work on</span>
                  {topGrammarTags.map(t => (
                    <span key={t.tag} className="chip chip-mono chip-coral" style={{ height: 22 }}>
                      {t.tag}{t.count > 1 ? ` ×${t.count}` : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {session.exercises.map((e, i) => {
                const r = session.sessionResult?.items.find(x => x.exercise.id === e.id);
                const correct = r?.feedback.correct;
                return (
                  <button key={e.id} onClick={() => session.goToExercise(i)} className="chip chip-mono" style={{
                    cursor: 'pointer',
                    height: 28, padding: '0 10px',
                    background: i === idx ? 'var(--ink)' : 'transparent',
                    color: i === idx ? 'var(--ink-on-dark)' : correct ? 'var(--green-700)' : 'var(--amber-700)',
                    borderColor: i === idx ? 'var(--ink)' : correct ? 'var(--green-700)' : 'var(--amber-700)',
                  }}>
                    #{i + 1} <Icon name={correct ? 'check' : 'x'} size={10} stroke={2.4} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Verdict header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 10, color: isCorrect ? 'var(--green-700)' : 'var(--amber-700)' }}>
              {isBatch ? `Exercise ${idx + 1} · ` : ''}
              {isCorrect ? 'Perfect — no issues!' : `Almost — ${errorCount} issue${errorCount !== 1 ? 's' : ''} to look at`}
            </div>
            <h1 className="h-display">
              {isCorrect ? (
                <>Well <span className="it">done</span>!</>
              ) : (
                <>Close, keep <span className="it">going</span>.</>
              )}
            </h1>
          </div>
          <div className="card" style={{ padding: '14px 18px', minWidth: 110, textAlign: 'center' }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Errors</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 32, lineHeight: 1, color: isCorrect ? 'var(--green-700)' : 'var(--amber-700)' }}>
              {isCorrect ? '0' : errorCount}
            </div>
            <div className="tiny" style={{ marginTop: 4 }}>{isCorrect ? 'errors' : 'errors found'}</div>
          </div>
        </div>

        {/* Diff side-by-side */}
        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="card" style={{ padding: 22 }}>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Your answer</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 19, lineHeight: 1.6, letterSpacing: '-0.005em' }}>
              <HighlightedText text={studentText} highlights={studentHighlights} />
            </div>
          </div>
          <div className="card" style={{ padding: 22, background: 'var(--bg-elev)' }}>
            <div className="eyebrow" style={{ marginBottom: 12, color: 'var(--green-700)' }}>
              {isCorrect ? 'Native version' : 'Correct version'}
            </div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 19, lineHeight: 1.6, letterSpacing: '-0.005em' }}>
              <HighlightedText text={correctText} highlights={correctHighlights} />
            </div>
          </div>
        </section>

        {/* AI explanation */}
        {result.explanation && (
          <section className="card" style={{ padding: 24 }}>
            <AiTutor label="AI tutor · overall">
              <p style={{ margin: 0 }}>{result.explanation}</p>
            </AiTutor>
          </section>
        )}

        {/* Per-error breakdown */}
        {result.errors.length > 0 && (
          <section>
            <h3 className="h-2" style={{ marginBottom: 14 }}>Errors, line by line</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.errors.map((e, i) => (
                <div key={i} className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                    <span className="chip chip-mono chip-coral">
                      <Icon name="x" size={11} stroke={2.5} />
                      {e.grammarTag}
                    </span>
                    <span className="tiny mono" style={{ color: 'var(--ink-3)' }}>error #{i + 1}</span>
                    <div style={{ flex: 1 }} />
                    <button className="btn btn-ghost btn-sm" onClick={() => { session.exitSession(); navigate('/generate'); }}>
                      <Icon name="sparkle" size={12} /> Practice this
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start' }}>
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 6 }}>You wrote</div>
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 17, lineHeight: 1.4 }}>
                        <span className="diff-strike">{e.fragment}</span>
                      </div>
                    </div>
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 6, color: 'var(--coral-700)' }}>Should be</div>
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 17, lineHeight: 1.4 }}>
                        <span className="diff-add">{e.correction}</span>
                      </div>
                    </div>
                  </div>

                  {e.explanation && (
                    <div style={{ marginTop: 16, padding: 14, background: 'var(--bg-elev)', borderRadius: 10, fontSize: 13.5, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                      {e.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
          <div style={{ flex: 1 }} />
          <button className="btn btn-ghost" onClick={handleFinish}>Back to dashboard</button>
          {isBatch && idx < total - 1 ? (
            <button className="btn btn-coral btn-lg" onClick={() => session.goToExercise(idx + 1)}>
              Next result <Icon name="arrow" size={13} />
            </button>
          ) : (
            <button className="btn btn-coral btn-lg" onClick={() => { session.exitSession(); navigate('/generate'); }}>
              {isSingle ? 'Practice more' : 'New session'} <Icon name="sparkle" size={13} />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
