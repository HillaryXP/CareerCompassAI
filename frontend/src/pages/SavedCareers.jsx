import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

function formatNaira(n) {
  if (!n && n !== 0) return '—';
  return `₦${Number(n).toLocaleString()}`;
}

export default function SavedCareers() {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = () => {
    setLoading(true);
    api
      .get('/careers/me/saved')
      .then((data) => setCareers(data.careers))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const unsave = async (id) => {
    try {
      await api.del(`/careers/${id}/save`);
      setCareers((prev) => prev.filter((c) => c.id !== id));
      showToast('Removed from saved careers');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: 'var(--space-7) var(--space-6) var(--space-9)' }}>
      <div className="stack gap-2" style={{ marginBottom: 32 }}>
        <span className="eyebrow">Your shortlist</span>
        <h1 style={{ fontSize: 32 }}>Saved careers</h1>
        <p>Careers you've bookmarked to revisit or compare later.</p>
      </div>

      {loading ? (
        <div className="page-loading"><span className="spinner" /> Loading…</div>
      ) : careers.length === 0 ? (
        <div className="panel empty-state">
          <p style={{ marginBottom: 20 }}>You haven't saved any careers yet.</p>
          <Link to="/explore" className="btn btn-primary">Browse careers</Link>
        </div>
      ) : (
        <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 22 }}>
          {careers.map((career) => (
            <div key={career.id} className="panel card-hover">
              <span className="badge badge-teal" style={{ marginBottom: 12, width: 'fit-content' }}>{career.category}</span>
              <h3 style={{ fontSize: 19, marginBottom: 8 }}>{career.title}</h3>
              <p style={{ fontSize: 14, marginBottom: 16 }}>{career.summary}</p>
              <div className="row" style={{ justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--line)', marginBottom: 14 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{formatNaira(career.salaryMin)}+</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-low)' }}>{career.growthOutlook} growth</span>
              </div>
              <div className="row gap-2">
                <Link to={`/careers/${career.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>View</Link>
                <button className="btn btn-danger btn-sm" onClick={() => unsave(career.id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
