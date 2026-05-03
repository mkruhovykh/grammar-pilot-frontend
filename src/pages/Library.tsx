import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { ExerciseTypeIcon, typeLabel } from '../components/ExerciseTypeIcon';
import { Icon } from '../components/Icon';
import { useSession } from '../hooks/useSession';
import { api } from '../api/client';
import type { ExerciseDto, CefrLevel, ExerciseType } from '../api/types';

const levels: (CefrLevel | 'All')[] = ['All', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const types: { id: ExerciseType | 'all'; l: string }[] = [
  { id: 'all', l: 'All' },
  { id: 'FIX_THE_ERROR', l: 'Fix' },
  { id: 'TRANSLATE', l: 'Translate' },
  { id: 'FILL_IN_THE_BLANK', l: 'Fill' },
  { id: 'REPHRASE', l: 'Rephrase' },
];

export function Library() {
  const navigate = useNavigate();
  const session = useSession();
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [level, setLevel] = useState<CefrLevel | 'All'>('All');
  const [type, setType] = useState<ExerciseType | 'all'>('all');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.exercises.list({
      level: level === 'All' ? undefined : level,
      type: type === 'all' ? undefined : type,
      page,
      size: 10,
    }).then(r => {
      setExercises(r.content);
      setTotalPages(r.totalPages);
      setTotalElements(r.totalElements);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [level, type, page]);

  return (
    <>
      <Topbar
        eyebrow={`Library · ${totalElements} exercises`}
        title="Browse the question bank"
        actions={<button className="btn btn-coral btn-sm" onClick={() => navigate('/generate')}><Icon name="plus" size={12} /> Generate new</button>}
      />

      <div className="scroll-y" style={{ flex: 1, padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Filter chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="eyebrow">Level</span>
            {levels.map(l => (
              <span key={l} className="chip chip-mono" style={{
                cursor: 'pointer',
                background: l === level ? 'var(--ink)' : 'transparent',
                color: l === level ? 'var(--ink-on-dark)' : 'var(--ink-2)',
                borderColor: l === level ? 'var(--ink)' : 'var(--line)'
              }} onClick={() => { setLevel(l); setPage(0); }}>{l}</span>
            ))}
          </div>

          <div style={{ width: 1, height: 22, background: 'var(--line)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="eyebrow">Type</span>
            {types.map(t => (
              <span key={t.id} className="chip" style={{
                cursor: 'pointer',
                background: t.id === type ? 'var(--ink)' : 'transparent',
                color: t.id === type ? 'var(--ink-on-dark)' : 'var(--ink-2)',
                borderColor: t.id === type ? 'var(--ink)' : 'var(--line)'
              }} onClick={() => { setType(t.id); setPage(0); }}>{t.l}</span>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <span className="tiny mono">{totalElements} results</span>
        </div>

        {/* Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '50px 130px 90px 1fr 160px',
            padding: '12px 20px', borderBottom: '1px solid var(--line)',
            background: 'var(--bg-elev)'
          }}>
            <div className="eyebrow">#</div>
            <div className="eyebrow">Type</div>
            <div className="eyebrow">Level</div>
            <div className="eyebrow">Topic & preview</div>
            <div className="eyebrow">Tags</div>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}><span className="spinner" /></div>
          ) : exercises.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <div className="body">No exercises found. Generate your first one!</div>
              <button className="btn btn-coral" style={{ marginTop: 16 }} onClick={() => navigate('/generate')}>
                <Icon name="sparkle" size={13} /> Generate exercise
              </button>
            </div>
          ) : exercises.map((e, i) => (
            <div key={e.id} style={{
              display: 'grid', gridTemplateColumns: '50px 130px 90px 1fr 160px',
              padding: '14px 20px', alignItems: 'center', gap: 4,
              borderBottom: i < exercises.length - 1 ? '1px solid var(--line)' : 'none',
              cursor: 'pointer',
            }} onClick={() => { session.startSingleExercise(e); navigate('/exercise'); }}>
              <div className="tiny mono" style={{ color: 'var(--ink-3)' }}>{String(i + 1 + page * 10).padStart(3, '0')}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ExerciseTypeIcon type={e.type} size={13} />
                <span style={{ fontSize: 12.5, fontWeight: 500 }}>{typeLabel(e.type)}</span>
              </div>
              <div><span className="chip chip-mono" style={{ height: 22, fontSize: 11 }}>{e.level}</span></div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 3 }}>{e.topic}</div>
                <div className="tiny" style={{
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  fontFamily: 'var(--serif)', fontSize: 13, fontStyle: 'italic'
                }}>"{e.text}"</div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {e.tags?.map(t => (
                  <span key={t} className="chip chip-mono" style={{ height: 20, fontSize: 10, padding: '0 7px' }}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0' }}>
            <button className="btn btn-ghost btn-sm" style={{ width: 32, padding: 0, justifyContent: 'center' }}
              onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
              <Icon name="arrowL" size={12} />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => (
              <button key={i} className="btn btn-ghost btn-sm" style={{
                width: 32, padding: 0, justifyContent: 'center',
                background: i === page ? 'var(--ink)' : undefined,
                color: i === page ? 'var(--ink-on-dark)' : undefined,
                borderColor: i === page ? 'var(--ink)' : undefined,
              }} onClick={() => setPage(i)}>{i + 1}</button>
            ))}
            <button className="btn btn-ghost btn-sm" style={{ width: 32, padding: 0, justifyContent: 'center' }}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>
              <Icon name="arrow" size={12} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
