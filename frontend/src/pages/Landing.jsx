import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Constellation from '../components/Constellation';

const STEPS = [
  {
    n: '01',
    title: 'Build your profile',
    body: 'Tell us your education, rate the skills you already have, and take a short interest quiz based on the Holland (RIASEC) model.',
  },
  {
    n: '02',
    title: 'The engine scores every career',
    body: 'A content-based filtering engine compares your profile against a catalogue of ICT and engineering roles on skill fit, interest fit, and personality fit.',
  },
  {
    n: '03',
    title: 'Get ranked, explainable matches',
    body: 'See your top career matches with a probability-style score, the exact skills you already have, and the ones worth learning next.',
  },
];

const FEATURES = [
  { title: 'Skill-gap breakdown', body: 'Every match shows precisely which required skills you have and which ones are missing.', tone: 'gold' },
  { title: 'RIASEC personality fit', body: 'Recommendations weigh how well a role suits your working style, not just your CV.', tone: 'teal' },
  { title: 'Real market context', body: 'Salary bands and growth outlook for the Nigerian ICT & engineering job market.', tone: 'gold' },
  { title: 'Transparent scoring', body: 'No black box — every score is explainable and broken down into its components.', tone: 'teal' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div>
      <section style={{ position: 'relative', overflow: 'hidden', paddingTop: 72 }}>
        <div
          style={{
            position: 'absolute', inset: 0, zIndex: 0,
            background: 'radial-gradient(circle at 15% 20%, rgba(245,165,36,0.12), transparent 45%), radial-gradient(circle at 85% 10%, rgba(75,214,196,0.1), transparent 40%)',
          }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 48, alignItems: 'center', paddingBottom: 40 }}>
          <div className="stack gap-5 fade-up">
            <span className="eyebrow">AI Career Paths Recommendation System</span>
            <h1 style={{ fontSize: 'clamp(38px, 5vw, 58px)' }}>
              Find the career your <span className="text-gradient">skills</span> were built for.
            </h1>
            <p style={{ fontSize: 17.5, maxWidth: 540 }}>
              CareerCompass AI analyzes your academic background, skills and interests against a
              living catalogue of ICT and engineering roles then explains exactly why each one fits,
              and what to learn next to fit even better.
            </p>
            <div className="row gap-3" style={{ marginTop: 8 }}>
              <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary">
                {user ? 'Go to dashboard' : 'Get your career matches'}
              </Link>
              <Link to="/explore" className="btn btn-secondary">Browse careers</Link>
            </div>
            <div className="row gap-5" style={{ marginTop: 20, flexWrap: 'wrap' }}>
              <div className="stack" style={{ gap: 2 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 700 }}>30+</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-low)' }}>Career paths mapped</span>
              </div>
              <div className="stack" style={{ gap: 2 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 700 }}>3</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-low)' }}>Weighted match signals</span>
              </div>
              <div className="stack" style={{ gap: 2 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 700 }}>0</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-low)' }}>Black-box scores</span>
              </div>
            </div>
          </div>
          <div style={{ height: 340 }}>
            <Constellation />
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
        <div className="stack gap-2" style={{ marginBottom: 40, maxWidth: 560 }}>
          <span className="eyebrow">How it works</span>
          <h2 style={{ fontSize: 34 }}>Three steps from confusion to a ranked plan.</h2>
        </div>
        <div className="stagger" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          {STEPS.map((s) => (
            <div key={s.n} className="panel" style={{ position: 'relative', width: '100%' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 44, color: 'var(--ink-500)', position: 'absolute', top: 20, right: 24 }}>{s.n}</span>
              <h3 style={{ fontSize: 20, marginBottom: 12, maxWidth: '80%' }}>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--ink-950)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="container" style={{ padding: 'var(--space-8) var(--space-6)' }}>
          <div className="stack gap-2" style={{ marginBottom: 40, maxWidth: 560 }}>
            <span className="eyebrow">Why it's different</span>
            <h2 style={{ fontSize: 34 }}>Guidance you can actually audit.</h2>
          </div>
          <div className="stagger" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
            {FEATURES.map((f) => (
              <div key={f.title} className="row gap-4 panel panel-tight" style={{ alignItems: 'flex-start', width: '100%' }}>
                <span
                  style={{
                    width: 10, height: 10, borderRadius: 3, marginTop: 6, flexShrink: 0,
                    background: f.tone === 'gold' ? 'var(--gold-400)' : 'var(--teal-400)',
                    boxShadow: f.tone === 'gold' ? '0 0 14px rgba(245,165,36,0.6)' : '0 0 14px rgba(75,214,196,0.6)',
                  }}
                />
                <div className="stack gap-1">
                  <h3 style={{ fontSize: 17 }}>{f.title}</h3>
                  <p>{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: 'var(--space-9) var(--space-6)' }}>
        <div className="panel" style={{ textAlign: 'center', padding: '64px 40px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(245,165,36,0.14), transparent 60%)' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2 style={{ fontSize: 32, marginBottom: 14 }}>Ready to see where your skills lead?</h2>
            <p style={{ maxWidth: 480, margin: '0 auto 28px' }}>
              It takes about three minutes to build your profile and unlock your ranked career matches.
            </p>
            <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary">
              {user ? 'View my matches' : 'Start free — no card needed'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
