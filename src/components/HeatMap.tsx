interface HeatCell {
  v: number;
  tag?: string;
  count?: number;
}

interface HeatRow {
  label: string;
  cells: HeatCell[];
}

interface HeatMapProps {
  data: HeatRow[];
  compact?: boolean;
}

export function HeatMap({ data, compact = false }: HeatMapProps) {
  const cell = compact ? 22 : 28;
  const gap = compact ? 4 : 5;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {data.map((row, ri) => (
        <div key={ri} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 14, alignItems: 'center' }}>
          <div style={{ fontSize: compact ? 11 : 12, color: 'var(--ink-2)', fontWeight: 500, textAlign: 'right' }}>
            {row.label}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${row.cells.length}, ${cell}px)`, gap, alignItems: 'center' }}>
            {row.cells.map((c, ci) => (
              <div
                key={ci}
                title={c.tag ? `${c.tag}: ${c.count ?? c.v} errors` : ''}
                className="heat-cell"
                style={{
                  width: cell, height: cell,
                  background: `var(--heat-${c.v})`,
                  border: c.v >= 4 ? '1px solid rgba(0,0,0,0.06)' : '1px solid rgba(0,0,0,0.04)'
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
