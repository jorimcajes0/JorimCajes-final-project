import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, UserCog, LogOut, Building2, ShieldCheck, Clock } from 'lucide-react';

export default function Layout() {
  const { logout, user, secondsRemaining } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const mins = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const secs = String(secondsRemaining % 60).padStart(2, '0');

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/employees', label: 'Employees', icon: Users },
    ...(user?.role === 'Administrator' ? [{ to: '/users', label: 'Users & Security', icon: UserCog }] : []),
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Building2 size={22} /></div>
          <div>
            <strong>PeopleDesk</strong>
            <small>Employee Management</small>
          </div>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{user?.name.split(' ').map(s => s[0]).slice(0, 2).join('') || 'U'}</div>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.role}</small>
            </div>
          </div>
          <button className="logout" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <span>Management / <b>{location.pathname.split('/')[1] || 'Dashboard'}</b></span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="sec-pill green"><ShieldCheck size={14} /> 2FA Verified</span>
            <span className="sec-pill neutral"><Clock size={14} /> Session: {mins}:{secs}</span>
            <span className="online-dot">● <span>Signed in · {user?.role}</span></span>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
