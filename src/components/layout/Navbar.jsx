import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const location = useLocation();

  return (
    <header className="app-navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          <div className="brand-logo">NW</div>
          <span className="brand-name">NeuroWell</span>
        </Link>
      </div>

      <nav className="navbar-nav">
        {user ? (
          <>
            <Link 
              to="/journal" 
              className={`nav-link ${location.pathname === '/journal' ? 'active' : ''}`}
            >
              Journal
            </Link>
            <Link 
              to="/chat" 
              className={`nav-link ${location.pathname === '/chat' ? 'active' : ''}`}
            >
              Chat
            </Link>
            <Link 
              to="/analytics" 
              className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}
            >
              Analytics
            </Link>
            <div className="nav-divider" />
            <button 
              onClick={signOut} 
              className="btn btn-ghost"
            >
              Sign out
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary">
            Sign in
          </Link>
        )}
      </nav>
    </header>
  );
}