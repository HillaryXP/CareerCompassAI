import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { recommendCareers, scoreCareer } from '../utils/recommend.js';

const router = Router();

function loadProfile(userId) {
  const row = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId);
  if (!row) return null;
  return {
    skills: JSON.parse(row.skills || '[]'),
    riasec: JSON.parse(row.riasec || '{}'),
    interests: JSON.parse(row.interests || '[]'),
    preferred_industries: JSON.parse(row.preferred_industries || '[]'),
  };
}

function loadCareers() {
  return db.prepare('SELECT * FROM careers').all().map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    summary: r.summary,
    description: r.description,
    required_skills: JSON.parse(r.required_skills || '[]'),
    nice_to_have_skills: JSON.parse(r.nice_to_have_skills || '[]'),
    riasec: JSON.parse(r.riasec || '[]'),
    education_requirement: r.education_requirement,
    salary_min: r.salary_min,
    salary_max: r.salary_max,
    growth_outlook: r.growth_outlook,
    demand_score: r.demand_score,
  }));
}

router.get('/', requireAuth, (req, res) => {
  const profile = loadProfile(req.user.id);
  if (!profile || profile.skills.length === 0) {
    return res.status(400).json({
      error: 'Complete your profile (skills and interest quiz) before requesting recommendations.',
    });
  }

  const limit = req.query.limit ? Number(req.query.limit) : 8;
  const careers = loadCareers();
  const results = recommendCareers(profile, careers, limit);

  const shaped = results.map((r) => ({
    career: {
      id: r.career.id,
      title: r.career.title,
      category: r.career.category,
      summary: r.career.summary,
      educationRequirement: r.career.education_requirement,
      salaryMin: r.career.salary_min,
      salaryMax: r.career.salary_max,
      growthOutlook: r.career.growth_outlook,
      demandScore: r.career.demand_score,
    },
    matchScore: r.matchScore,
    breakdown: r.breakdown,
    matchedSkills: r.matchedSkills,
    missingSkills: r.missingSkills,
  }));

  res.json({ recommendations: shaped, generatedAt: new Date().toISOString() });
});

router.get('/:careerId', requireAuth, (req, res) => {
  const profile = loadProfile(req.user.id);
  if (!profile || profile.skills.length === 0) {
    return res.status(400).json({ error: 'Complete your profile before requesting a match score.' });
  }
  const careers = loadCareers();
  const career = careers.find((c) => c.id === req.params.careerId);
  if (!career) return res.status(404).json({ error: 'Career not found.' });

  const result = scoreCareer(profile, career);
  res.json({
    matchScore: result.matchScore,
    breakdown: result.breakdown,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills,
  });
});

export default router;
