import { NavLink } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <aside className="app-sidebar">
      <nav className="sidebar-nav">
        <NavLink 
          to="/app/journal"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">📝</span>
          <span className="sidebar-text">Mood Journal</span>
        </NavLink>

        <NavLink 
          to="/app/chat"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">💭</span>
          <span className="sidebar-text">AI Chat</span>
        </NavLink>

        <NavLink 
          to="/app/breathing"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">🫁</span>
          <span className="sidebar-text">Breathing</span>
        </NavLink>

        <NavLink 
          to="/app/meditation"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">🧘</span>
          <span className="sidebar-text">Meditation</span>
        </NavLink>

        <NavLink 
          to="/app/self-care"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">💆</span>
          <span className="sidebar-text">Self-Care</span>
        </NavLink>

        <NavLink 
          to="/app/affirmations"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">✨</span>
          <span className="sidebar-text">Affirmations</span>
        </NavLink>

        <NavLink 
          to="/app/webcam"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">📹</span>
          <span className="sidebar-text">Face Detection</span>
        </NavLink>

        <NavLink 
          to="/app/drawing"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">🎨</span>
          <span className="sidebar-text">Drawing</span>
        </NavLink>

        <NavLink 
          to="/app/voice"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">🎤</span>
          <span className="sidebar-text">Voice</span>
        </NavLink>

        <div className="sidebar-divider" />

        <NavLink 
          to="/app/analytics"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">📊</span>
          <span className="sidebar-text">Analytics</span>
        </NavLink>

        <NavLink 
          to="/app/resources"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">📚</span>
          <span className="sidebar-text">Resources</span>
        </NavLink>

        <NavLink 
          to="/app/community"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">💬</span>
          <span className="sidebar-text">Community</span>
        </NavLink>

        <NavLink 
          to="/app/settings"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">⚙️</span>
          <span className="sidebar-text">Settings</span>
        </NavLink>
      </nav>
    </aside>
  );
}