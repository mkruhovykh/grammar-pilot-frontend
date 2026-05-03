import { useNavigate, useLocation } from 'react-router-dom';
import { Icon } from './Icon';


const items = [
  { id: '/', label: 'Today', icon: 'home' },
  { id: '/generate', label: 'Practice', icon: 'sparkle' },
  { id: '/weak-spots', label: 'Weak spots', icon: 'target' },
  { id: '/library', label: 'Library', icon: 'grid' },
  { id: '/history', label: 'History', icon: 'history' },
];

const meta = [
  { id: '/profile', label: 'Profile', icon: 'user' },
];

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="sidebar">
      <div className="brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        <div className="brand-mark">
          <span style={{ position: 'relative', zIndex: 1 }}>g</span>
        </div>
        <div className="brand-name">Grammar <span className="it">Pilot</span></div>
      </div>

      <div className="nav">
        {items.map(it => (
          <button
            key={it.id}
            className={'nav-item' + (isActive(it.id) ? ' active' : '')}
            onClick={() => navigate(it.id)}
          >
            <span className="nav-icon"><Icon name={it.icon} size={15} /></span>
            <span>{it.label}</span>
          </button>
        ))}
      </div>

      <div className="nav-section">Account</div>
      <div className="nav">
        {meta.map(it => (
          <button
            key={it.id}
            className={'nav-item' + (isActive(it.id) ? ' active' : '')}
            onClick={() => navigate(it.id)}
          >
            <span className="nav-icon"><Icon name={it.icon} size={15} /></span>
            <span>{it.label}</span>
          </button>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <button
        className="nav-item"
        onClick={() => navigate('/onboarding?tour=true')}
        style={{ gap: 10, color: 'var(--ink-2)' }}
      >
        <span className="nav-icon"><Icon name="info" size={15} /></span>
        <span>App tour</span>
      </button>
    </aside>
  );
}
