import { careers } from './careers.js';

// Build a de-duplicated master skill list from the career catalogue so the
// front-end profile builder always stays in sync with what the engine understands.
export function getSkillCatalogue() {
  const set = new Set();
  for (const c of careers) {
    c.required_skills.forEach((s) => set.add(s));
    c.nice_to_have_skills.forEach((s) => set.add(s));
  }
  return Array.from(set).sort();
}

export const riasecCatalogue = [
  { code: 'R', name: 'Realistic', blurb: 'Hands-on, practical, likes working with tools, machines or systems.' },
  { code: 'I', name: 'Investigative', blurb: 'Analytical, curious, enjoys solving problems and researching ideas.' },
  { code: 'A', name: 'Artistic', blurb: 'Creative, expressive, enjoys design and original thinking.' },
  { code: 'S', name: 'Social', blurb: 'People-focused, enjoys teaching, helping and collaborating.' },
  { code: 'E', name: 'Enterprising', blurb: 'Persuasive, ambitious, enjoys leading and driving outcomes.' },
  { code: 'C', name: 'Conventional', blurb: 'Organized, detail-oriented, enjoys structure and precision.' },
];

export const industries = [
  'Software & SaaS',
  'Fintech',
  'Telecommunications',
  'Healthcare Technology',
  'Energy & Power',
  'Construction & Infrastructure',
  'Manufacturing',
  'Government & Public Sector',
  'Education Technology',
  'E-commerce & Retail Tech',
];

export const educationLevels = [
  'Secondary School (SSCE)',
  'OND / HND',
  'BSc / BEng (Undergraduate)',
  'MSc (Postgraduate)',
  'PhD',
];
