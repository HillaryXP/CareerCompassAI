import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/wizard.css';

const STEP_LABELS = ['Education', 'Skills', 'Interest quiz', 'Preferences', 'Review'];

export default function Onboarding() {
  const { profile, saveProfile } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState(0);
  const [catalogue, setCatalogue] = useState({ skills: [], riasec: [], industries: [], educationLevels: [] });
  const [loadingCatalogue, setLoadingCatalogue] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [educationLevel, setEducationLevel] = useState(profile?.educationLevel || '');
  const [fieldOfStudy, setFieldOfStudy] = useState(profile?.fieldOfStudy || '');
  const [skills, setSkills] = useState(profile?.skills || []); // [{name, level}]
  const [riasec, setRiasec] = useState(profile?.riasec || { R: 2, I: 2, A: 2, S: 2, E: 2, C: 2 });
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState(profile?.interests || []);
  const [preferredIndustries, setPreferredIndustries] = useState(profile?.preferredIndustries || []);
  const [workStyle, setWorkStyle] = useState(profile?.workStyle || '');
  const [skillFilter, setSkillFilter] = useState('');

  useEffect(() => {
    api
      .get('/catalogue', { auth: false })
      .then(setCatalogue)
      .finally(() => setLoadingCatalogue(false));
  }, []);

  const toggleSkill = (name) => {
    setSkills((prev) => {
      const exists = prev.find((s) => s.name === name);
      if (exists) return prev.filter((s) => s.name !== name);
      return [...prev, { name, level: 3 }];
    });
  };

  const setSkillLevel = (name, level) => {
    setSkills((prev) => prev.map((s) => (s.name === name ? { ...s, level } : s)));
  };

  const addInterest = (e) => {
    e.preventDefault();
    const value = interestInput.trim();
    if (value && !interests.includes(value)) setInterests([...interests, value]);
    setInterestInput('');
  };

  const removeInterest = (value) => setInterests(interests.filter((i) => i !== value));

  const toggleIndustry = (name) => {
    setPreferredIndustries((prev) => (prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]));
  };

  const visibleSkills = useMemo(() => {
    if (!skillFilter.trim()) return catalogue.skills;
    return catalogue.skills.filter((s) => s.toLowerCase().includes(skillFilter.toLowerCase()));
  }, [catalogue.skills, skillFilter]);

  const canProceed = () => {
    if (step === 0) return educationLevel.trim().length > 0;
    if (step === 1) return skills.length >= 3;
    return true;
  };

  const next = () => setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const submit = async () => {
    setSaving(true);
    setError('');
    try {
      await saveProfile({
        educationLevel,
        fieldOfStudy,
        skills,
        riasec,
        interests,
        preferredIndustries,
        workStyle,
      });
      showToast('Profile saved — generating your matches…', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loadingCatalogue) {
    return (
      <div className="page-loading">
        <span className="spinner" /> Loading profile builder…
      </div>
    );
  }

  return (
    <div className="wizard-shell">
      <div className="stack gap-1" style={{ marginBottom: 20 }}>
        <span className="eyebrow">Step {step + 1} of {STEP_LABELS.length} — {STEP_LABELS[step]}</span>
        <h1 style={{ fontSize: 28 }}>Let's build your profile</h1>
      </div>

      <div className="wizard-steps">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className={`wizard-step-dot ${i < step ? 'done' : i === step ? 'active' : ''}`} />
        ))}
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="panel fade-up" key={step}>
        {step === 0 && (
          <div className="stack gap-4">
            <div className="field">
              <label>Highest education level</label>
              <select className="select" value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
                <option value="">Select your level…</option>
                {catalogue.educationLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Field of study (optional)</label>
              <input
                className="input" placeholder="e.g. Computer Science"
                value={fieldOfStudy} onChange={(e) => setFieldOfStudy(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="stack gap-4">
            <p style={{ fontSize: 14 }}>
              Select every skill you currently have, then rate your proficiency. Pick at least 3 — the more
              accurate this is, the sharper your matches will be.
            </p>
            <input
              className="input" placeholder="Search skills… (e.g. Python, SQL, Figma)"
              value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}
            />
            <div className="skill-grid" style={{ maxHeight: 380, overflowY: 'auto', paddingRight: 4 }}>
              {visibleSkills.map((name) => {
                const selected = skills.find((s) => s.name === name);
                return (
                  <div key={name} className={`skill-row ${selected ? 'selected' : ''}`}>
                    <div className="skill-row-head" onClick={() => toggleSkill(name)}>
                      <span className="skill-name">{name}</span>
                      <span style={{ fontSize: 16, color: selected ? 'var(--gold-300)' : 'var(--text-low)' }}>
                        {selected ? '✓' : '+'}
                      </span>
                    </div>
                    {selected && (
                      <div className="level-dots">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <div
                            key={lvl}
                            className={`level-dot ${selected.level >= lvl ? 'on' : ''}`}
                            onClick={() => setSkillLevel(name, lvl)}
                            title={`Proficiency ${lvl}/5`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <span className="form-hint">{skills.length} skill{skills.length === 1 ? '' : 's'} selected</span>
          </div>
        )}

        {step === 2 && (
          <div className="stack">
            <p style={{ fontSize: 14, marginBottom: 16 }}>
              Rate how much each statement sounds like you, based on the RIASEC (Holland Code) model of
              vocational personality. This shapes how strongly personality-driven roles factor into your matches.
            </p>
            {catalogue.riasec.map((r) => (
              <div key={r.code} className="riasec-card">
                <div className="riasec-head">
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: 17 }}>{r.name}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold-300)' }}>{riasec[r.code] ?? 2}/5</span>
                </div>
                <p style={{ fontSize: 13.5 }}>{r.blurb}</p>
                <input
                  type="range" min="0" max="5" step="1" className="riasec-slider"
                  value={riasec[r.code] ?? 2}
                  onChange={(e) => setRiasec({ ...riasec, [r.code]: Number(e.target.value) })}
                />
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="stack gap-5">
            <div className="field">
              <label>Career interests / keywords</label>
              <form onSubmit={addInterest} className="row gap-2">
                <input
                  className="input" placeholder="e.g. artificial intelligence, fintech, robotics — press Enter"
                  value={interestInput} onChange={(e) => setInterestInput(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm">Add</button>
              </form>
              {interests.length > 0 && (
                <div className="row gap-2" style={{ flexWrap: 'wrap', marginTop: 6 }}>
                  {interests.map((i) => (
                    <span key={i} className="chip active" onClick={() => removeInterest(i)}>{i} ✕</span>
                  ))}
                </div>
              )}
            </div>

            <div className="field">
              <label>Preferred industries</label>
              <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                {catalogue.industries.map((ind) => (
                  <span
                    key={ind}
                    className={`chip ${preferredIndustries.includes(ind) ? 'active' : ''}`}
                    onClick={() => toggleIndustry(ind)}
                  >
                    {ind}
                  </span>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Preferred work style (optional)</label>
              <textarea
                className="input" placeholder="e.g. I like hands-on building more than meetings; I enjoy leading small teams…"
                value={workStyle} onChange={(e) => setWorkStyle(e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="stack gap-5">
            <div className="stack gap-1">
              <span className="eyebrow">Education</span>
              <p style={{ color: 'var(--text-hi)' }}>{educationLevel}{fieldOfStudy ? ` · ${fieldOfStudy}` : ''}</p>
            </div>
            <div className="stack gap-1">
              <span className="eyebrow">Skills ({skills.length})</span>
              <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                {skills.map((s) => (
                  <span key={s.name} className="badge badge-gold">{s.name} · {s.level}/5</span>
                ))}
              </div>
            </div>
            <div className="stack gap-1">
              <span className="eyebrow">Personality profile</span>
              <div className="row gap-2" style={{ flexWrap: 'wrap' }}>
                {catalogue.riasec.map((r) => (
                  <span key={r.code} className="badge badge-teal">{r.name} {riasec[r.code] ?? 2}/5</span>
                ))}
              </div>
            </div>
            {interests.length > 0 && (
              <div className="stack gap-1">
                <span className="eyebrow">Interests</span>
                <p style={{ color: 'var(--text-hi)' }}>{interests.join(', ')}</p>
              </div>
            )}
            {preferredIndustries.length > 0 && (
              <div className="stack gap-1">
                <span className="eyebrow">Preferred industries</span>
                <p style={{ color: 'var(--text-hi)' }}>{preferredIndustries.join(', ')}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="wizard-nav">
        <button className="btn btn-ghost" onClick={back} disabled={step === 0}>← Back</button>
        {step < STEP_LABELS.length - 1 ? (
          <button className="btn btn-primary" onClick={next} disabled={!canProceed()}>Continue →</button>
        ) : (
          <button className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? <span className="spinner" /> : 'See my career matches →'}
          </button>
        )}
      </div>
    </div>
  );
}
