import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Constellation from '../components/Constellation';
import '../styles/auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <div className="auth-quote stack gap-4">
          <div style={{ height: 220 }}>
            <Constellation />
          </div>
          <p style={{ color: 'var(--text-hi)', fontFamily: 'var(--font-display)', fontSize: 20, lineHeight: 1.4 }}>
            "Career decisions now require the analysis of vast and dynamic information."
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-low)' }}>— the case for AI-guided career decisions</p>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card fade-up">
          <span className="eyebrow">Welcome back</span>
          <h1 style={{ fontSize: 30, margin: '10px 0 28px' }}>Log in to CareerCompass</h1>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email" type="email" className="input" placeholder="you@example.com" required
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password" type="password" className="input" placeholder="••••••••" required
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? <span className="spinner" /> : 'Log in'}
            </button>
          </form>

          <p style={{ marginTop: 22, fontSize: 14, textAlign: 'center' }}>
            New here? <Link to="/register" style={{ color: 'var(--gold-300)', fontWeight: 600 }}>Create an account</Link>
          </p>

          <div className="panel panel-tight" style={{ marginTop: 24, fontSize: 12.5 }}>
            <strong style={{ color: 'var(--text-mid)' }}>Demo admin:</strong> admin@careercompass.ng / Admin@12345
          </div>
        </div>
      </div>
    </div>
  );
}
