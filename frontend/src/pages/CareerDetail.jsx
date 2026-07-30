import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ScoreRing from '../components/ScoreRing';

function formatNaira(n) {
  if (!n && n !== 0) return '—';
  return `₦${Number(n).toLocaleString()}`;
}

const BREAKDOWN_LABELS = {
  skillFit: { label: 'Skill fit', weight: '60%', tone: 'gold' },
  riasecFit: { label: 'Personality fit (RIASEC)', weight: '30%', tone: 'teal' },
  interestFit: { label: 'Interest fit', weight: '10%', tone: 'gold' },
};

export default function CareerDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [career, setCareer] = useState(null);
  const [match, setMatch] = useState(null);
  const [matchError, setMatchError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setMatch(null);
    setMatchError('');

    const tasks = [api.get(`/careers/${id}`, { auth: false })];
    if (user) {
      tasks.push(api.get(`/recommendations/${id}`).catch((e) => ({ __error: e.message })));
      tasks.push(api.get('/careers/me/saved').catch(() => ({ careers: [] })));
    }

    Promise.all(tasks)
      .then(([careerData, matchData, savedData]) => {
        if (!mounted) return;
        setCareer(careerData.career);
        if (matchData) {
          if (matchData.__error) setMatchError(matchData.__error);
          else setMatch(matchData);
        }
        if (savedData) setSaved(savedData.careers.some((c) => c.id === id));
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [id, user]);

  const toggleSave = async () => {
    try {
      if (saved) {
        await api.del(`/careers/${id}/save`);
        setSaved(false);
        showToast('Removed from saved careers');
      } else {
        await api.post(`/careers/${id}/save`);
        setSaved(true);
        showToast('Saved to your list', 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <span className="spinner" /> Loading career details…
      </div>
    );
  }

  if (!career) {
    return (
      <div className="container" style={{ padding: '80px var(--space-6)', textAlign: 'center' }}>
        <p>Career not found.</p>
        <Link to="/explore" className="btn btn-secondary" style={{ marginTop: 16 }}>Back to explore</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: 'var(--space-7) var(--space-6) var(--space-9)' }}>
      <Link to="/explore" className="nav-link" style={{ fontSize: 13.5, marginBottom: 20, display: 'inline-block' }}>
        ← Back to all careers
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: match ? '1.5fr 1fr' : '1fr', gap: 32, alignItems: 'flex-start' }}>
        <div className="stack gap-5">
          <div className="panel fade-up">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
              <div className="stack gap-2">
                <span className="badge badge-gold" style={{ width: 'fit-content' }}>{career.category}</span>
                <h1 style={{ fontSize: 32 }}>{career.title}</h1>
                <p style={{ fontSize: 16, maxWidth: 560 }}>{career.summary}</p>
              </div>
              {user && (
                <button className={`btn btn-sm ${saved ? 'btn-teal' : 'btn-secondary'}`} onClick={toggleSave}>
                  {saved ? '★ Saved' : '☆ Save career'}
                </button>
              )}
            </div>

            <p style={{ marginTop: 20, fontSize: 15, lineHeight: 1.75 }}>{career.description}</p>

            <div className="row gap-5" style={{ marginTop: 28, flexWrap: 'wrap' }}>
              <div className="stack gap-1">
                <span className="eyebrow">Salary range</span>
                <span style={{ fontSize: 17, fontWeight: 700 }}>{formatNaira(career.salaryMin)} – {formatNaira(career.salaryMax)}</span>
              </div>
              <div className="stack gap-1">
                <span className="eyebrow">Growth outlook</span>
                <span style={{ fontSize: 17, fontWeight: 700, color: 'var(--teal-300)' }}>{career.growthOutlook}</span>
              </div>
              <div className="stack gap-1">
                <span className="eyebrow">Education</span>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{career.educationRequirement}</span>
              </div>
            </div>
          </div>

          <div className="panel fade-up">
            <h3 style={{ fontSize: 18, marginBottom: 16 }}>Required skills</h3>
            <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
              {career.requiredSkills.map((s) => {
                const isMatched = match?.matchedSkills?.some((m) => m.name === s && m.tier === 'required');
                const isMissing = match?.missingSkills?.some((m) => m.name === s && m.tier === 'required');
                return (
                  <span key={s} className={`chip chip-static ${isMatched ? 'chip-matched' : isMissing ? 'chip-missing' : ''}`}>
                    {isMatched ? '✓ ' : isMissing ? '+ ' : ''}{s}
                  </span>
                );
              })}
            </div>
            {career.niceToHaveSkills.length > 0 && (
              <>
                <h3 style={{ fontSize: 18, margin: '22px 0 16px' }}>Nice-to-have skills</h3>
                <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                  {career.niceToHaveSkills.map((s) => {
                    const isMatched = match?.matchedSkills?.some((m) => m.name === s && m.tier === 'nice-to-have');
                    return (
                      <span key={s} className={`chip chip-static ${isMatched ? 'chip-matched' : ''}`}>
                        {isMatched ? '✓ ' : ''}{s}
                      </span>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="stack gap-5" style={{ position: 'sticky', top: 100 }}>
          {!user && (
            <div className="panel fade-up" style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: 18, marginBottom: 10 }}>See how well you match</h3>
              <p style={{ marginBottom: 18 }}>Build your profile to get a personalized score for this career.</p>
              <Link to="/register" className="btn btn-primary btn-block">Build my profile</Link>
            </div>
          )}

          {user && matchError && (
            <div className="panel fade-up" style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: 18, marginBottom: 10 }}>Complete your profile</h3>
              <p style={{ marginBottom: 18 }}>{matchError}</p>
              <Link to="/onboarding" className="btn btn-primary btn-block">Continue setup</Link>
            </div>
          )}

          {match && (
            <div className="panel fade-up">
              <div className="stack" style={{ alignItems: 'center', marginBottom: 22 }}>
                <ScoreRing value={match.matchScore} size={110} stroke={9} />
                <p style={{ marginTop: 14, textAlign: 'center', fontSize: 14 }}>
                  {match.matchScore >= 75
                    ? 'Excellent alignment with your profile.'
                    : match.matchScore >= 45
                    ? 'Solid alignment — a few skill gaps to close.'
                    : 'A stretch role — worth it if the interest is strong.'}
                </p>
              </div>
              <div className="stack gap-4">
                {Object.entries(match.breakdown).map(([key, value]) => (
                  <div key={key}>
                    <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: 'var(--text-mid)' }}>
                        {BREAKDOWN_LABELS[key].label} <span style={{ color: 'var(--text-low)' }}>({BREAKDOWN_LABELS[key].weight})</span>
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{value}%</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${BREAKDOWN_LABELS[key].tone === 'gold' ? 'bar-fill-gold' : 'bar-fill-teal'}`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {match.missingSkills?.filter((s) => s.tier === 'required').length > 0 && (
                <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
                  <span className="eyebrow" style={{ marginBottom: 10, display: 'block' }}>To close the gap</span>
                  <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                    {match.missingSkills.filter((s) => s.tier === 'required').map((s) => (
                      <span key={s.name} className="chip chip-static chip-missing">{s.name}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
