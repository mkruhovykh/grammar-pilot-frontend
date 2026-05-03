interface StatProps {
  label: string;
  value: string;
  hint?: string;
  accent?: 'coral';
}

export function Stat({ label, value, hint, accent }: StatProps) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div className="eyebrow" style={{ marginBottom: 10 }}>{label}</div>
      <div style={{
        fontFamily: 'var(--serif)', fontSize: 36, lineHeight: 1, letterSpacing: '-0.02em',
        color: accent === 'coral' ? 'var(--coral-600)' : 'var(--ink)'
      }}>{value}</div>
      {hint && <div className="tiny" style={{ marginTop: 6 }}>{hint}</div>}
    </div>
  );
}
