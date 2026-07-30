import { useEffect, useState } from 'react';
import { api } from '../../api/client';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then(setStats);
  }, []);

  return (
    <div className="stack gap-5">
      <div className="stack gap-1">
        <span className="eyebrow">System overview</span>
        <h1 style={{ fontSize: 28 }}>Admin dashboard</h1>
      </div>

      {!stats ? (
        <div className="page-loading" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
            <div className="stat-card">
              <span className="eyebrow">Registered users</span>
              <div className="stat-num" style={{ color: 'var(--gold-300)', marginTop: 8 }}>{stats.userCount}</div>
            </div>
            <div className="stat-card">
              <span className="eyebrow">Careers in catalogue</span>
              <div className="stat-num" style={{ color: 'var(--teal-300)', marginTop: 8 }}>{stats.careerCount}</div>
            </div>
            <div className="stat-card">
              <span className="eyebrow">Completed profiles</span>
              <div className="stat-num" style={{ marginTop: 8 }}>{stats.completedProfiles}</div>
            </div>
          </div>

          <div className="panel">
            <h3 style={{ fontSize: 17, marginBottom: 18 }}>Careers by category</h3>
            <div className="stack gap-3">
              {stats.categories.map((c) => (
                <div key={c.category}>
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6, fontSize: 13.5 }}>
                    <span>{c.category}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-low)' }}>{c.c}</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill bar-fill-gold"
                      style={{ width: `${(c.c / stats.careerCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
