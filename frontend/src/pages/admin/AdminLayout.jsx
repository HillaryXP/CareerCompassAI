import { NavLink, Outlet } from 'react-router-dom';
import '../../styles/admin.css';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <span className="eyebrow" style={{ display: 'block', marginBottom: 16, paddingLeft: 16 }}>Admin</span>
        <NavLink to="/admin" end className={({ isActive }) => `admin-sidebar-link${isActive ? ' active' : ''}`}>
          Overview
        </NavLink>
        <NavLink to="/admin/careers" className={({ isActive }) => `admin-sidebar-link${isActive ? ' active' : ''}`}>
          Careers catalogue
        </NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => `admin-sidebar-link${isActive ? ' active' : ''}`}>
          Users
        </NavLink>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
