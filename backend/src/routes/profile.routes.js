import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function serializeProfile(row) {
  if (!row) return null;
  return {
    userId: row.user_id,
    educationLevel: row.education_level,
    fieldOfStudy: row.field_of_study,
    interests: JSON.parse(row.interests || '[]'),
    skills: JSON.parse(row.skills || '[]'),
    riasec: JSON.parse(row.riasec || '{}'),
    preferredIndustries: JSON.parse(row.preferred_industries || '[]'),
    workStyle: row.work_style,
    updatedAt: row.updated_at,
    complete: JSON.parse(row.skills || '[]').length > 0 && Object.keys(JSON.parse(row.riasec || '{}')).length > 0,
  };
}

router.get('/', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
  res.json({ profile: serializeProfile(row) });
});

router.put('/', requireAuth, (req, res) => {
  const { educationLevel, fieldOfStudy, interests, skills, riasec, preferredIndustries, workStyle } = req.body || {};

  const exists = db.prepare('SELECT user_id FROM profiles WHERE user_id = ?').get(req.user.id);
  const payload = {
    education_level: educationLevel ?? null,
    field_of_study: fieldOfStudy ?? null,
    interests: JSON.stringify(interests ?? []),
    skills: JSON.stringify(skills ?? []),
    riasec: JSON.stringify(riasec ?? {}),
    preferred_industries: JSON.stringify(preferredIndustries ?? []),
    work_style: workStyle ?? null,
  };

  if (exists) {
    db.prepare(
      `UPDATE profiles SET education_level=@education_level, field_of_study=@field_of_study, interests=@interests,
       skills=@skills, riasec=@riasec, preferred_industries=@preferred_industries, work_style=@work_style,
       updated_at=datetime('now') WHERE user_id=@user_id`
    ).run({ ...payload, user_id: req.user.id });
  } else {
    db.prepare(
      `INSERT INTO profiles (user_id, education_level, field_of_study, interests, skills, riasec, preferred_industries, work_style)
       VALUES (@user_id, @education_level, @field_of_study, @interests, @skills, @riasec, @preferred_industries, @work_style)`
    ).run({ ...payload, user_id: req.user.id });
  }

  const row = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(req.user.id);
  res.json({ profile: serializeProfile(row) });
});

export default router;
