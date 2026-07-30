import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--line)', marginTop: 'var(--space-9)' }}>
      <div className="container" style={{ padding: '48px var(--space-6) 40px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '24px' }}>
        <div className="stack gap-2">
          <div className="brand">
            <BrandMark size={24} />
            CareerCompass AI
          </div>
          <p style={{ maxWidth: 320, fontSize: 13.5 }}>
            A final-year Computer Science project: an AI-driven career path recommendation
            system for students and professionals navigating the Nigerian job market.
          </p>
        </div>
        <div className="row gap-5" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="stack gap-2">
            <span className="eyebrow">Product</span>
            <Link to="/explore" className="nav-link">Explore careers</Link>
            <Link to="/register" className="nav-link">Get started</Link>
          </div>
          <div className="stack gap-2">
            <span className="eyebrow">Project</span>
            <span className="nav-link" style={{ color: 'var(--text-low)' }}>Caritas University, Enugu</span>
            <span className="nav-link" style={{ color: 'var(--text-low)' }}>Dept. of Computer Science</span>
          </div>
        </div>
      </div>
      <div style={{ borderTop: '1px solid var(--line)', padding: '18px var(--space-6)', textAlign: 'center', fontSize: 12.5, color: 'var(--text-low)' }}>
        © {new Date().getFullYear()} CareerCompass AI — Design & Implementation of an AI Career Paths Recommendation System.
      </div>
    </footer>
  );
}
