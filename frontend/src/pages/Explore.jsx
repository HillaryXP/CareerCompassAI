import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../api/client';

function formatNaira(n) {
  if (!n && n !== 0) return '—';
  return `₦${Number(n).toLocaleString()}`;
}

export default function Explore() {
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    api
      .get('/careers', { auth: false })
      .then((data) => setCareers(data.careers))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(careers.map((c) => c.category));
    return ['All', ...Array.from(set).sort()];
  }, [careers]);

  const filtered = useMemo(() => {
    return careers.filter((c) => {
      const matchesCategory = category === 'All' || c.category === category;
      const matchesSearch =
        !search.trim() ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.summary.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [careers, category, search]);

  return (
    <div className="container" style={{ padding: 'var(--space-7) var(--space-6) var(--space-9)' }}>
      <div className="stack gap-2" style={{ marginBottom: 32, maxWidth: 620 }}>
        <span className="eyebrow">Career catalogue</span>
        <h1 style={{ fontSize: 32 }}>Explore {careers.length || ''} career paths</h1>
        <p>Browse the full catalogue used by the recommendation engine — search, filter, and dive into any role.</p>
      </div>

      <div className="row gap-4" style={{ marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="input" placeholder="Search careers…" style={{ maxWidth: 320 }}
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
        <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
          {categories.map((c) => (
            <span key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="page-loading"><span className="spinner" /> Loading catalogue…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">No careers match your search.</div>
      ) : (
        <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 22 }}>
          {filtered.map((career) => (
            <Link key={career.id} to={`/careers/${career.id}`} className="panel card-hover" style={{ display: 'block' }}>
              <span className="badge badge-teal" style={{ marginBottom: 12, width: 'fit-content' }}>{career.category}</span>
              <h3 style={{ fontSize: 19, marginBottom: 8 }}>{career.title}</h3>
              <p style={{ fontSize: 14, marginBottom: 16 }}>{career.summary}</p>
              <div className="row" style={{ justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--line)' }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{formatNaira(career.salaryMin)}+</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-low)' }}>{career.growthOutlook} growth</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
