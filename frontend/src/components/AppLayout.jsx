
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AppLayout = ({ children, title }) => {
  const { organization, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const name = organization?.name || 'Organization';
  const initial = name.charAt(0).toUpperCase();
  const isDashboard = location.pathname === '/dashboard';

  const handleBack = () => {
    if (location.pathname.includes('/participants')) {
      navigate('/landing-pages');
    } else if (location.pathname.includes('/events/new')) {
      navigate('/events');
    } else if (location.pathname.includes('/events/')) {
      navigate('/landing-pages');
    } else if (location.pathname === '/landing-pages') {
      navigate('/events');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <button
          className="app-logo"
          onClick={() => navigate('/dashboard')}
          type="button"
        >
          ◈ EVENTHUB
        </button>

        <nav className="app-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `app-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <span>⌂</span> Dashboard
          </NavLink>

          <NavLink
            to="/events"
            className={({ isActive }) =>
              `app-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <span>▦</span> Events
          </NavLink>

          <NavLink
            to="/landing-pages"
            className={({ isActive }) =>
              `app-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <span>▱</span> Landing Pages
          </NavLink>

          <div className="app-nav-link disabled">
            <span>♙</span> Registrations
          </div>

          <div className="app-nav-link disabled">
            <span>⚙</span> Settings
          </div>
        </nav>

        <button className="app-logout" onClick={handleLogout}>
          ↪ Log Out
        </button>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            {!isDashboard && (
              <button
                className="back-button"
                onClick={handleBack}
                type="button"
              >
                ← Back
              </button>
            )}

            <span className="topbar-title">{title}</span>
          </div>

          <div className="topbar-user">
            <span className="user-avatar">{initial}</span>
            <span>{name}</span>
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;
