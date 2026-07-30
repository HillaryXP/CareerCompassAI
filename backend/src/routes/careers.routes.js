import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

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

router.get('/', (req, res) => {
  const { category, q } = req.query;
  let rows = db.prepare('SELECT * FROM careers ORDER BY title ASC').all();
  if (category) rows = rows.filter((r) => r.category === category);
  if (q) {
    const term = String(q).toLowerCase();
    rows = rows.filter(
      (r) => r.title.toLowerCase().includes(term) || r.summary.toLowerCase().includes(term)
    );
  }
  res.json({ careers: rows.map(serializeCareer) });
});

router.get('/categories', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT category FROM careers ORDER BY category ASC').all();
  res.json({ categories: rows.map((r) => r.category) });
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM careers WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Career not found.' });
  res.json({ career: serializeCareer(row) });
});

router.post('/:id/save', requireAuth, (req, res) => {
  const career = db.prepare('SELECT id FROM careers WHERE id = ?').get(req.params.id);
  if (!career) return res.status(404).json({ error: 'Career not found.' });
  db.prepare('INSERT OR IGNORE INTO saved_careers (user_id, career_id) VALUES (?, ?)').run(
    req.user.id,
    req.params.id
  );
  res.status(201).json({ saved: true });
});

router.delete('/:id/save', requireAuth, (req, res) => {
  db.prepare('DELETE FROM saved_careers WHERE user_id = ? AND career_id = ?').run(req.user.id, req.params.id);
  res.json({ saved: false });
});

router.get('/me/saved', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.* FROM careers c JOIN saved_careers s ON c.id = s.career_id WHERE s.user_id = ? ORDER BY s.saved_at DESC`
    )
    .all(req.user.id);
  res.json({ careers: rows.map(serializeCareer) });
});

export default router;
