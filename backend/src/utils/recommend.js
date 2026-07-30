// Content-based filtering recommendation engine.
//
// A user profile is compared against every career in the catalogue on three
// weighted signals, producing an explainable probability-style match score:
//
//   1. Skill fit (60%)    – overlap between the user's rated skills and the
//                           career's required / nice-to-have skills.
//   2. RIASEC fit (30%)   – overlap between the user's Holland Code scores
//                           (from the interest quiz) and the career's profile.
//   3. Interest fit (10%) – free-text interests / preferred industries that
//                           textually relate to the career.
//
// The weights are deliberately simple and inspectable (per the project's
// "reduced bias" and "interpretability" goals from Chapter 1/2) rather than a
// black-box model, and every score is returned with the matched/missing
// skills that produced it.

function norm(s) {
  return String(s || '').trim().toLowerCase();
}

function skillFit(userSkills, career) {
  const userMap = new Map(userSkills.map((s) => [norm(s.name), Number(s.level) || 3]));

  const required = career.required_skills;
  const nice = career.nice_to_have_skills;

  const matched = [];
  const missing = [];
  let weightedSum = 0;

  for (const skill of required) {
    const level = userMap.get(norm(skill));
    if (level) {
      matched.push({ name: skill, level, tier: 'required' });
      weightedSum += Math.min(level, 5) / 5;
    } else {
      missing.push({ name: skill, tier: 'required' });
    }
  }
  const requiredScore = required.length ? (weightedSum / required.length) * 100 : 50;

  let niceMatchedCount = 0;
  for (const skill of nice) {
    const level = userMap.get(norm(skill));
    if (level) {
      niceMatchedCount += 1;
      matched.push({ name: skill, level, tier: 'nice-to-have' });
    } else {
      missing.push({ name: skill, tier: 'nice-to-have' });
    }
  }
  const niceBonus = nice.length ? (niceMatchedCount / nice.length) * 15 : 0;

  const score = Math.min(100, requiredScore * 0.85 + niceBonus);
  return { score, matched, missing };
}

function riasecFit(userRiasec, career) {
  const codes = career.riasec || [];
  if (!codes.length) return 50;
  const maxPossible = 5;
  const total = codes.reduce((sum, code) => sum + (Number(userRiasec[code]) || 0), 0);
  return Math.min(100, (total / (codes.length * maxPossible)) * 100);
}

function interestFit(interests, preferredIndustries, career) {
  const haystack = norm(`${career.title} ${career.category} ${career.summary} ${career.description}`);
  const terms = [...(interests || []), ...(preferredIndustries || [])];
  if (!terms.length) return 40; // neutral baseline
  let hits = 0;
  for (const term of terms) {
    const t = norm(term);
    if (t && haystack.includes(t)) hits += 1;
  }
  return Math.min(100, (hits / terms.length) * 100 + (hits > 0 ? 20 : 0));
}

export function scoreCareer(profile, career) {
  const skills = skillFit(profile.skills || [], career);
  const riasec = riasecFit(profile.riasec || {}, career);
  const interest = interestFit(profile.interests || [], profile.preferred_industries || [], career);

  const overall = skills.score * 0.6 + riasec * 0.3 + interest * 0.1;

  return {
    careerId: career.id,
    matchScore: Math.round(Math.max(0, Math.min(100, overall))),
    breakdown: {
      skillFit: Math.round(skills.score),
      riasecFit: Math.round(riasec),
      interestFit: Math.round(interest),
    },
    matchedSkills: skills.matched.sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'required' ? -1 : 1)),
    missingSkills: skills.missing.sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'required' ? -1 : 1)),
  };
}

export function recommendCareers(profile, careers, limit = null) {
  const results = careers.map((career) => ({
    career,
    ...scoreCareer(profile, career),
  }));
  results.sort((a, b) => b.matchScore - a.matchScore);
  return limit ? results.slice(0, limit) : results;
}
