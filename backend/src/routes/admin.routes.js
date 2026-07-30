import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

function serializeCareer(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    summary: row.summary,
    description: row.description,
    requiredSkills: JSON.parse(row.required_skills || '[]'),
    niceToHaveSkills: JSON.parse(row.nice_to_have_skills || '[]'),
    riasec: JSON.parse(row.riasec || '[]'),
    educationRequirement: row.education_requirement,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    growthOutlook: row.growth_outlook,
    demandScore: row.demand_score,
  };
}

router.get('/stats', (req, res) => {
  const userCount = db.prepare("SELECT COUNT(*) c FROM users WHERE role = 'user'").get().c;
  const careerCount = db.prepare('SELECT COUNT(*) c FROM careers').get().c;
  const completedProfiles = db
    .prepare("SELECT COUNT(*) c FROM profiles WHERE skills != '[]' AND riasec != '{}'")
    .get().c;
  const categories = db.prepare('SELECT category, COUNT(*) c FROM careers GROUP BY category').all();
  res.json({ userCount, careerCount, completedProfiles, categories });
});

router.get('/users', (req, res) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.created_at,
              (p.skills != '[]' AND p.riasec != '{}') AS profile_complete
       FROM users u LEFT JOIN profiles p ON p.user_id = u.id
       ORDER BY u.created_at DESC`
    )
    .all();
  res.json({
    users: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      createdAt: r.created_at,
      profileComplete: !!r.profile_complete,
    })),
  });
});

router.get('/careers', (req, res) => {
  const rows = db.prepare('SELECT * FROM careers ORDER BY title ASC').all();
  res.json({ careers: rows.map(serializeCareer) });
});

router.post('/careers', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.category || !b.summary || !b.description) {
    return res.status(400).json({ error: 'title, category, summary and description are required.' });
  }
  const id = b.id || b.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || uuid();
  db.prepare(
    `INSERT INTO careers (id, title, category, summary, description, required_skills, nice_to_have_skills, riasec, education_requirement, salary_min, salary_max, growth_outlook, demand_score)
     VALUES (@id, @title, @category, @summary, @description, @required_skills, @nice_to_have_skills, @riasec, @education_requirement, @salary_min, @salary_max, @growth_outlook, @demand_score)`
  ).run({
    id,
    title: b.title,
    category: b.category,
    summary: b.summary,
    description: b.description,
    required_skills: JSON.stringify(b.requiredSkills || []),
    nice_to_have_skills: JSON.stringify(b.niceToHaveSkills || []),
    riasec: JSON.stringify(b.riasec || []),
    education_requirement: b.educationRequirement || null,
    salary_min: b.salaryMin || null,
    salary_max: b.salaryMax || null,
    growth_outlook: b.growthOutlook || null,
    demand_score: b.demandScore || 70,
  });
  const row = db.prepare('SELECT * FROM careers WHERE id = ?').get(id);
  res.status(201).json({ career: serializeCareer(row) });
});

router.put('/careers/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM careers WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Career not found.' });
  const b = req.body || {};
  db.prepare(
    `UPDATE careers SET title=@title, category=@category, summary=@summary, description=@description,
     required_skills=@required_skills, nice_to_have_skills=@nice_to_have_skills, riasec=@riasec,
     education_requirement=@education_requirement, salary_min=@salary_min, salary_max=@salary_max,
     growth_outlook=@growth_outlook, demand_score=@demand_score WHERE id=@id`
  ).run({
    id: req.params.id,
    title: b.title ?? existing.title,
    category: b.category ?? existing.category,
    summary: b.summary ?? existing.summary,
    description: b.description ?? existing.description,
    required_skills: JSON.stringify(b.requiredSkills ?? JSON.parse(existing.required_skills)),
    nice_to_have_skills: JSON.stringify(b.niceToHaveSkills ?? JSON.parse(existing.nice_to_have_skills)),
    riasec: JSON.stringify(b.riasec ?? JSON.parse(existing.riasec)),
    education_requirement: b.educationRequirement ?? existing.education_requirement,
    salary_min: b.salaryMin ?? existing.salary_min,
    salary_max: b.salaryMax ?? existing.salary_max,
    growth_outlook: b.growthOutlook ?? existing.growth_outlook,
    demand_score: b.demandScore ?? existing.demand_score,
  });
  const row = db.prepare('SELECT * FROM careers WHERE id = ?').get(req.params.id);
  res.json({ career: serializeCareer(row) });
});

router.delete('/careers/:id', (req, res) => {
  const info = db.prepare('DELETE FROM careers WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Career not found.' });
  res.json({ deleted: true });
});

export default router;
