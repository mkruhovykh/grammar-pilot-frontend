import type { ReactNode } from 'react';

interface AiTutorProps {
  children?: ReactNode;
  label?: string;
  thinking?: boolean;
}

export function AiTutor({ children, label = 'AI tutor', thinking = false }: AiTutorProps) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <div className="ai-avatar">g</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 5 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>{label}</span>
          <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: 0.05 }}>haiku-4-5</span>
        </div>
        {thinking ? (
          <div className="ai-msg" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="shimmer" style={{ height: 10, width: '85%' }} />
            <div className="shimmer" style={{ height: 10, width: '70%' }} />
            <div className="shimmer" style={{ height: 10, width: '40%' }} />
          </div>
        ) : (
          <div className="ai-msg">{children}</div>
        )}
      </div>
    </div>
  );
}
