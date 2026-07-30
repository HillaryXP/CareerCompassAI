import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import db from '../db.js';
import { careers } from './careers.js';

async function seed() {
  // Insert careers
  for (const c of careers) {
    await db.prepare(`
      INSERT INTO careers (id, title, category, summary, description, required_skills, nice_to_have_skills, riasec, education_requirement, salary_min, salary_max, growth_outlook, demand_score)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title, category=excluded.category, summary=excluded.summary, description=excluded.description,
        required_skills=excluded.required_skills, nice_to_have_skills=excluded.nice_to_have_skills, riasec=excluded.riasec,
        education_requirement=excluded.education_requirement, salary_min=excluded.salary_min, salary_max=excluded.salary_max,
        growth_outlook=excluded.growth_outlook, demand_score=excluded.demand_score
    `).run(
      c.id, c.title, c.category, c.summary, c.description,
      JSON.stringify(c.required_skills), JSON.stringify(c.nice_to_have_skills),
      JSON.stringify(c.riasec), c.education_requirement, c.salary_min, c.salary_max,
      c.growth_outlook, c.demand_score
    );
  }
  console.log(`Seeded ${careers.length} careers.`);

  // Seed a demo admin account if none exists
  const adminEmail = 'admin@careercompass.ng';
  const existingAdmin = await db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const id = uuid();
    const hash = bcrypt.hashSync('Admin@12345', 10);
    await db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    ).run(id, 'System Admin', adminEmail, hash, 'admin');
    console.log(`Seeded demo admin -> ${adminEmail} / Admin@12345`);
  } else {
    console.log('Demo admin already exists, skipping.');
  }
}

seed().catch(console.error);
