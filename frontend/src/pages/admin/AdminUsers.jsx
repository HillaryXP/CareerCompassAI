import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminUsers() {
  const [users, setUsers] = useState(null);

  useEffect(() => {
    api.get('/admin/users').then((data) => setUsers(data.users));
  }, []);

  return (
    <div className="stack gap-5">
      <div className="stack gap-1">
        <span className="eyebrow">People</span>
        <h1 style={{ fontSize: 28 }}>Users</h1>
      </div>

      {!users ? (
        <div className="page-loading" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Profile</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ color: 'var(--text-hi)', fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-gold' : ''}`}>{u.role}</span>
                  </td>
                  <td>
                    {u.profileComplete ? (
                      <span className="badge badge-teal">Complete</span>
                    ) : (
                      <span className="badge">Incomplete</span>
                    )}
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
