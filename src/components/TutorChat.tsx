import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import type { TutorMessageDto } from '../api/types';
import { AiTutor } from './AiTutor';
import { Icon } from './Icon';

interface TutorChatProps {
  exerciseId: string;
  /** Fallback message shown when the thread is empty. */
  introMessage: string;
}

const MAX_INPUT = 500;

export function TutorChat({ exerciseId, introMessage }: TutorChatProps) {
  const [messages, setMessages] = useState<TutorMessageDto[]>([]);
  const [draft, setDraft] = useState('');
  const [loadingThread, setLoadingThread] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Load history when the exercise changes.
  useEffect(() => {
    let cancelled = false;
    setLoadingThread(true);
    setError(null);
    setMessages([]);
    setDraft('');
    api.tutor
      .thread(exerciseId)
      .then(history => {
        if (!cancelled) setMessages(history);
      })
      .catch(err => {
        if (!cancelled) setError(err.message ?? 'Failed to load tutor history');
      })
      .finally(() => {
        if (!cancelled) setLoadingThread(false);
      });
    return () => {
      cancelled = true;
    };
  }, [exerciseId]);

  // Auto-scroll to the bottom whenever a new message lands.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  const send = async () => {
    const content = draft.trim();
    if (!content || sending) return;

    const optimistic: TutorMessageDto = {
      id: `tmp-${Date.now()}`,
      role: 'USER',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    setDraft('');
    setSending(true);
    setError(null);

    try {
      const reply = await api.tutor.ask(exerciseId, { content });
      setMessages(prev => [...prev, reply]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Tutor failed to reply';
      setError(message);
    } finally {
      setSending(false);
    }
  };

  const reset = async () => {
    if (sending) return;
    try {
      await api.tutor.reset(exerciseId);
      setMessages([]);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reset thread';
      setError(message);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const overLimit = draft.length > MAX_INPUT;
  const canSend = draft.trim().length > 0 && !overLimit && !sending;

  const lastMessage = messages[messages.length - 1];
  const hasOrphanQuestion =
    !sending && !loadingThread && lastMessage?.role === 'USER';

  const retryOrphan = () => {
    if (!hasOrphanQuestion || !lastMessage) return;
    setDraft(lastMessage.content);
    setError(null);
  };

  return (
    <>
      <div
        ref={scrollRef}
        className="scroll-y"
        style={{ flex: 1, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        {loadingThread ? (
          <AiTutor thinking />
        ) : messages.length === 0 ? (
          <AiTutor>{introMessage}</AiTutor>
        ) : (
          messages.map(m =>
            m.role === 'ASSISTANT' ? (
              <AiTutor key={m.id}>{m.content}</AiTutor>
            ) : (
              <div key={m.id} className="user-msg">
                {m.content}
              </div>
            )
          )
        )}

        {sending && <AiTutor thinking />}
        {error && <div className="tutor-error">{error}</div>}

        {hasOrphanQuestion && !error && (
          <div className="tutor-error" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span>AI didn't reply to your last question.</span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={retryOrphan}
              style={{ padding: '2px 8px', fontSize: 11, height: 'auto' }}
            >
              <Icon name="refresh" size={11} /> Retry
            </button>
          </div>
        )}
      </div>

      <div
        style={{
          padding: 14,
          borderTop: '1px solid var(--line)',
          background: 'var(--bg-card)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            className="input"
            placeholder="Ask the tutor anything..."
            style={{ flex: 1, height: 36 }}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={sending}
            data-gramm="false"
            data-gramm_editor="false"
            data-enable-grammarly="false"
          />
          <button
            className="btn btn-primary btn-sm"
            style={{ width: 36, padding: 0, justifyContent: 'center', opacity: canSend ? 1 : 0.5 }}
            onClick={send}
            disabled={!canSend}
            title="Send"
          >
            <Icon name="arrow" size={13} />
          </button>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 11,
            color: overLimit ? 'var(--coral-500)' : 'var(--ink-3)',
          }}
        >
          <button
            className="btn btn-ghost btn-sm"
            onClick={reset}
            disabled={sending || messages.length === 0}
            style={{ padding: '2px 6px', fontSize: 11, height: 'auto' }}
            title="Clear conversation"
          >
            <Icon name="refresh" size={11} /> Clear
          </button>
          <span className="mono">
            {draft.length} / {MAX_INPUT}
          </span>
        </div>
      </div>
    </>
  );
}
