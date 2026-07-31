import { Link } from 'react-router-dom';
import ScoreRing from './ScoreRing';

function formatNaira(n) {
  if (!n && n !== 0) return '—';
  return `₦${Number(n).toLocaleString()}`;
}

export default function CareerCard({ rec }) {
  const { career, matchScore, matchedSkills } = rec;
  const topMatched = matchedSkills.filter((s) => s.tier === 'required').slice(0, 3);

  return (
    <Link to={`/careers/${career.id}`} className="panel card-hover" style={{ display: 'block', textDecoration: 'none' }}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div className="stack gap-2" style={{ flex: 1, minWidth: 0 }}>
          <span className="badge badge-gold" style={{ width: 'fit-content' }}>{career.category}</span>
          <h3 style={{ fontSize: 21 }}>{career.title}</h3>
          <p style={{ fontSize: 14 }}>{career.summary}</p>
        </div>
        <div style={{ alignSelf: 'flex-start' }}>
          <ScoreRing value={matchScore} size={72} />
        </div>
      </div>

      {topMatched.length > 0 && (
        <div className="row gap-2" style={{ marginTop: 18, flexWrap: 'wrap' }}>
          {topMatched.map((s) => (
            <span key={s.name} className="chip chip-static chip-matched" style={{ fontSize: 12.5, padding: '5px 12px' }}>
              ✓ {s.name}
            </span>
          ))}
        </div>
      )}

      <div className="row" style={{ justifyContent: 'space-between', marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
        <div className="stack" style={{ gap: 2 }}>
          <span style={{ fontSize: 11, color: 'var(--text-low)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Salary range</span>
          <span style={{ fontSize: 13.5, fontWeight: 600 }}>{formatNaira(career.salaryMin)} – {formatNaira(career.salaryMax)}</span>
        </div>
        <div className="stack" style={{ gap: 2, alignItems: 'flex-end' }}>
          <span style={{ fontSize: 11, color: 'var(--text-low)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>Growth outlook</span>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--teal-300)' }}>{career.growthOutlook}</span>
        </div>
      </div>
    </Link>
  );
}
