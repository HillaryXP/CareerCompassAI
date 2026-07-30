import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, profile } = useAuth();

  return (
    <div className="container" style={{ padding: 'var(--space-7) var(--space-6) var(--space-9)', maxWidth: 760 }}>
      <div className="stack gap-2" style={{ marginBottom: 32 }}>
        <span className="eyebrow">Account</span>
        <h1 style={{ fontSize: 32 }}>Your profile</h1>
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="row gap-3">
            <span className="avatar" style={{ width: 48, height: 48, fontSize: 17 }}>
              {user?.name?.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
            </span>
            <div className="stack" style={{ gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 700 }}>{user?.name}</span>
              <span style={{ fontSize: 13.5, color: 'var(--text-low)' }}>{user?.email}</span>
            </div>
          </div>
          {user?.role === 'admin' && <span className="badge badge-gold">Admin</span>}
        </div>
      </div>

      <div className="panel">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontSize: 18 }}>Career profile</h3>
          <Link to="/onboarding" className="btn btn-secondary btn-sm">
            {profile?.complete ? 'Edit profile' : 'Complete profile'}
          </Link>
        </div>

        {!profile?.complete ? (
          <p>You haven't finished building your profile yet, so recommendations aren't available.</p>
        ) : (
          <div className="stack gap-4">
            <div className="stack gap-1">
              <span className="eyebrow">Education</span>
              <p style={{ color: 'var(--text-hi)' }}>{profile.educationLevel}{profile.fieldOfStudy ? ` · ${profile.fieldOfStudy}` : ''}</p>
            </div>
            <div className="stack gap-1">
              <span className="eyebrow">Skills ({profile.skills.length})</span>
              <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                {profile.skills.map((s) => (
                  <span key={s.name} className="badge badge-gold">{s.name} · {s.level}/5</span>
                ))}
              </div>
            </div>
            {profile.interests.length > 0 && (
              <div className="stack gap-1">
                <span className="eyebrow">Interests</span>
                <p style={{ color: 'var(--text-hi)' }}>{profile.interests.join(', ')}</p>
              </div>
            )}
            {profile.preferredIndustries.length > 0 && (
              <div className="stack gap-1">
                <span className="eyebrow">Preferred industries</span>
                <p style={{ color: 'var(--text-hi)' }}>{profile.preferredIndustries.join(', ')}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
