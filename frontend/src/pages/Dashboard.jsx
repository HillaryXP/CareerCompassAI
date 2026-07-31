import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import CareerCard from '../components/CareerCard';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [recs, setRecs] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get('/recommendations?limit=9')
      .then((data) => {
        if (mounted) setRecs(data.recommendations);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';

  if (loading) {
    return (
      <div className="page-loading">
        <span className="spinner" /> Scoring careers against your profile…
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '80px var(--space-6)' }}>
        <div className="panel empty-state" style={{ maxWidth: 560, margin: '0 auto' }}>
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Almost there</span>
          <h2 style={{ margin: '14px 0', fontSize: 24 }}>Complete your profile to unlock matches</h2>
          <p style={{ marginBottom: 24 }}>{error}</p>
          <Link to="/onboarding" className="btn btn-primary">Build my profile</Link>
        </div>
      </div>
    );
  }

  const top = recs?.[0];

  return (
    <div className="container" style={{ padding: 'var(--space-7) var(--space-6) var(--space-9)' }}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
        <div className="stack gap-2">
          <span className="eyebrow">Your matches</span>
          <h1 style={{ fontSize: 'clamp(24px, 4vw, 32px)' }}>Welcome back, {firstName}.</h1>
          <p>Ranked using your skills, RIASEC profile and interests — {recs?.length || 0} careers scored.</p>
        </div>
        <Link to="/onboarding" className="btn btn-secondary btn-sm" style={{ width: '100%', maxWidth: 220 }}>Update profile</Link>
      </div>

      {top && (
        <div className="panel fade-up" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(245,165,36,0.08), var(--ink-800))', borderColor: 'rgba(245,165,36,0.3)' }}>
          <span className="badge badge-gold" style={{ marginBottom: 12 }}>🏆 Top match</span>
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div className="stack gap-2" style={{ maxWidth: 480 }}>
              <h2 style={{ fontSize: 26 }}>{top.career.title}</h2>
              <p>{top.career.summary}</p>
              <Link to={`/careers/${top.career.id}`} className="btn btn-primary btn-sm" style={{ width: 'fit-content', marginTop: 8 }}>
                See full breakdown →
              </Link>
            </div>
            <div className="stack" style={{ alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 48, fontWeight: 700, color: 'var(--gold-300)' }}>
                {top.matchScore}%
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-low)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>match score</span>
            </div>
          </div>
        </div>
      )}

      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 22 }}>
        {recs?.map((r) => (
          <CareerCard key={r.career.id} rec={r} />
        ))}
      </div>
    </div>
  );
}
