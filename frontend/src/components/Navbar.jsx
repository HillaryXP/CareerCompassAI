import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandMark from './BrandMark';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <BrandMark />
          CareerCompass <span className="text-gradient">AI</span>
        </Link>

        <button
          className="hamburger"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="hamburger-line" />
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>

        <nav className="nav-links">
          <NavLink to="/explore" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
            Explore Careers
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
              Dashboard
            </NavLink>
          )}
          {user && (
            <NavLink to="/saved" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
              Saved
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-cta">
          {!user && (
            <>
              <Link to="/login" className="btn btn-ghost" onClick={closeMenu}>
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Get started
              </Link>
            </>
          )}
          {user && (
            <>
              <Link to="/profile" className="row gap-2" title="Edit profile" onClick={closeMenu}>
                <span className="avatar">{initials || 'U'}</span>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          )}
        </div>
      </div>

      <div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
        <div className="container" style={{ paddingTop: 0, paddingBottom: 14 }}>
          <nav className="nav-links">
            <NavLink to="/explore" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
              Explore Careers
            </NavLink>
            {user && (
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
                Dashboard
              </NavLink>
            )}
            {user && (
              <NavLink to="/saved" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
                Saved
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="nav-cta" style={{ marginTop: 6 }}>
            {!user && (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={closeMenu}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Get started
                </Link>
              </>
            )}
            {user && (
              <>
                <Link to="/profile" className="row gap-2" title="Edit profile" onClick={closeMenu}>
                  <span className="avatar">{initials || 'U'}</span>
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
