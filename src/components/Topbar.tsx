import type { ReactNode } from 'react';

interface TopbarProps {
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export function Topbar({ title, eyebrow, actions }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        {eyebrow && <div className="eyebrow" style={{ marginBottom: 2 }}>{eyebrow}</div>}
        <div style={{ fontFamily: 'var(--serif)', fontSize: 22, letterSpacing: '-0.01em' }}>{title}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {actions}
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'linear-gradient(135deg, oklch(0.82 0.10 35), var(--coral-600))',
          display: 'grid', placeItems: 'center', color: 'white',
          fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 16,
          border: '2px solid var(--bg)', boxShadow: '0 0 0 1px var(--line)'
        }}>m</div>
      </div>
    </header>
  );
}
