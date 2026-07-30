import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Constellation from '../components/Constellation';
import '../styles/auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/onboarding', { replace: true });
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
            "Personalized, data-driven career guidance — scalable, and available to everyone."
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-low)' }}>— the goal of this project</p>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card fade-up">
          <span className="eyebrow">Get started</span>
          <h1 style={{ fontSize: 30, margin: '10px 0 28px' }}>Create your account</h1>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name" type="text" className="input" placeholder="Ada Lovelace" required
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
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
                id="password" type="password" className="input" placeholder="At least 6 characters" required minLength={6}
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? <span className="spinner" /> : 'Create account'}
            </button>
          </form>

          <p style={{ marginTop: 22, fontSize: 14, textAlign: 'center' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--gold-300)', fontWeight: 600 }}>Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
