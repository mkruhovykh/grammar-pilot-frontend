import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AiTutor } from '../components/AiTutor';
import { Icon } from '../components/Icon';
import { api } from '../api/client';
import type { SessionReviewDto, SessionReviewItemDto } from '../api/types';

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

function ReviewItem({ item }: { item: SessionReviewItemDto }) {
  const { exercise, answer, feedback } = item;
  const isCorrect = feedback.correct;
  const errorCount = feedback.errors.filter(e => e.fragment).length;

  let studentText: string;
  let correctText: string;
  let studentHighlights: { fragment: string; className: string }[] = [];
  let correctHighlights: { fragment: string; className: string }[] = [];

  if (exercise.type === 'FILL_IN_THE_BLANK') {
    const correction = feedback.errors[0]?.correction ?? answer;
    studentText = exercise.text.replace('___', answer);
    correctText = isCorrect ? studentText : exercise.text.replace('___', correction);
    if (isCorrect) {
      studentHighlights = [{ fragment: answer, className: 'diff-add' }];
    } else {
      studentHighlights = [{ fragment: answer, className: 'diff-strike' }];
      correctHighlights = [{ fragment: correction, className: 'diff-add' }];
    }
  } else {
    studentText = answer;
    correctText = feedback.nativeVersion || answer;
    if (!isCorrect) {
      studentHighlights = feedback.errors.filter(e => e.fragment).map(e => ({ fragment: e.fragment, className: 'diff-strike' }));
      correctHighlights = feedback.errors.filter(e => e.correction).map(e => ({ fragment: e.correction, className: 'diff-add' }));
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Exercise prompt */}
      <div className="card" style={{ padding: 22, background: 'var(--bg-elev)' }}>
        <div className="eyebrow" style={{ marginBottom: 8 }}>{exercise.instruction}</div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 20, lineHeight: 1.5 }}>{exercise.text}</div>
      </div>

      {/* Verdict */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 8, color: isCorrect ? 'var(--green-700)' : 'var(--amber-700)' }}>
            {isCorrect ? 'Perfect — no issues!' : `Almost — ${errorCount} issue${errorCount !== 1 ? 's' : ''}`}
          </div>
          <h2 className="h-display">
            {isCorrect ? <>Well <span className="it">done</span>!</> : <>Close, keep <span className="it">going</span>.</>}
          </h2>
        </div>
        <div className="card" style={{ padding: '12px 16px', minWidth: 100, textAlign: 'center' }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Errors</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1, color: isCorrect ? 'var(--green-700)' : 'var(--amber-700)' }}>
            {isCorrect ? '0' : errorCount}
          </div>
        </div>
      </div>

      {/* Diff */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div className="card" style={{ padding: 22 }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Your answer</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 19, lineHeight: 1.6 }}>
            <HighlightedText text={studentText} highlights={studentHighlights} />
          </div>
        </div>
        <div className="card" style={{ padding: 22, background: 'var(--bg-elev)' }}>
          <div className="eyebrow" style={{ marginBottom: 12, color: 'var(--green-700)' }}>
            {isCorrect ? 'Native version' : 'Correct version'}
          </div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 19, lineHeight: 1.6 }}>
            <HighlightedText text={correctText} highlights={correctHighlights} />
          </div>
        </div>
      </section>

      {/* AI explanation */}
      {feedback.explanation && (
        <section className="card" style={{ padding: 24 }}>
          <AiTutor label="AI tutor · overall">
            <p style={{ margin: 0 }}>{feedback.explanation}</p>
          </AiTutor>
        </section>
      )}

      {/* Per-error breakdown */}
      {feedback.errors.length > 0 && (
        <section>
          <h3 className="h-2" style={{ marginBottom: 14 }}>Errors, line by line</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {feedback.errors.map((e, i) => (
              <div key={i} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <span className="chip chip-mono chip-coral">
                    <Icon name="x" size={11} stroke={2.5} />
                    {e.grammarTag}
                  </span>
                  <span className="tiny mono" style={{ color: 'var(--ink-3)' }}>error #{i + 1}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start' }}>
                  <div>
                    <div className="eyebrow" style={{ marginBottom: 6 }}>You wrote</div>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 17 }}>
                      <span className="diff-strike">{e.fragment}</span>
                    </div>
                  </div>
                  <div>
                    <div className="eyebrow" style={{ marginBottom: 6, color: 'var(--coral-700)' }}>Should be</div>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 17 }}>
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
    </div>
  );
}

export function SessionReview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [review, setReview] = useState<SessionReviewDto | null>(null);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.sessions.review(id).then(setReview).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}><span className="spinner" /></div>;
  }

  if (!review) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, flexDirection: 'column', gap: 16 }}>
        <div className="body">Session not found.</div>
        <button className="btn btn-ghost" onClick={() => navigate('/history')}>Back to history</button>
      </div>
    );
  }

  const item = review.items[idx];
  const total = review.items.length;

  return (
    <>
      <header className="topbar" style={{ paddingLeft: 24, paddingRight: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/history')}>
            <Icon name="arrowL" size={13} /> History
          </button>
          <div style={{ height: 22, width: 1, background: 'var(--line)' }} />
          <div className="eyebrow">
            {review.topic} · {review.summary.score}/{review.summary.total} correct
          </div>
          <div style={{ height: 22, width: 1, background: 'var(--line)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {review.items.map((it, i) => {
              const correct = it.feedback.correct;
              return (
                <button key={i} onClick={() => setIdx(i)} style={{
                  width: i === idx ? 28 : 18, height: 4, borderRadius: 2, border: 'none', padding: 0,
                  cursor: 'pointer',
                  background: i === idx ? 'var(--coral-500)' : correct ? 'var(--green-700)' : 'var(--amber-700)'
                }} />
              );
            })}
            <span className="tiny mono" style={{ marginLeft: 8 }}>{idx + 1} / {total}</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setIdx(i => i - 1)} disabled={idx === 0}>
            <Icon name="arrowL" size={12} /> Prev
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setIdx(i => i + 1)} disabled={idx >= total - 1}>
            Next <Icon name="arrow" size={12} />
          </button>
        </div>
      </header>

      <div className="scroll-y" style={{ flex: 1, padding: '32px 56px 40px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        {/* Score summary */}
        <div className="card" style={{ padding: '20px 24px', background: 'var(--bg-elev)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Session score</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 28, lineHeight: 1 }}>
                {review.summary.score} <span style={{ color: 'var(--ink-3)' }}>/ {review.summary.total}</span>
                <span className="tiny mono" style={{ marginLeft: 10, color: 'var(--ink-3)' }}>
                  {review.summary.total > 0 ? Math.round((review.summary.score / review.summary.total) * 100) : 0}%
                  {typeof review.summary.durationSec === 'number' && ` · ${Math.floor(review.summary.durationSec / 60)}m ${review.summary.durationSec % 60}s`}
                </span>
              </div>
            </div>
            {review.summary.topGrammarTags.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="eyebrow">Work on</span>
                {review.summary.topGrammarTags.map(t => (
                  <span key={t.tag} className="chip chip-mono chip-coral" style={{ height: 22 }}>
                    {t.tag}{t.count > 1 ? ` ×${t.count}` : ''}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {review.items.map((it, i) => {
              const correct = it.feedback.correct;
              return (
                <button key={i} onClick={() => setIdx(i)} className="chip chip-mono" style={{
                  cursor: 'pointer', height: 28, padding: '0 10px',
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

        {item && <ReviewItem item={item} />}

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
          <div style={{ flex: 1 }} />
          <button className="btn btn-ghost" onClick={() => navigate('/history')}>Back to history</button>
          {idx < total - 1 ? (
            <button className="btn btn-coral btn-lg" onClick={() => setIdx(i => i + 1)}>
              Next exercise <Icon name="arrow" size={13} />
            </button>
          ) : (
            <button className="btn btn-coral btn-lg" onClick={() => navigate('/generate')}>
              New session <Icon name="sparkle" size={13} />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
