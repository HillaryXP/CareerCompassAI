# CareerCompass AI — AI Career Paths Recommendation System

A full-stack implementation of the final-year project *"Design and Implementation of an
AI Career Paths Recommendation System"*: a web app that profiles a user's education,
skills and vocational interests (RIASEC), then scores a catalogue of ICT and
engineering careers against that profile using a transparent, explainable
**content-based filtering** recommendation engine.

## Stack

- **Backend:** Node.js, Express, SQLite (`better-sqlite3`), JWT auth, bcrypt.
- **Frontend:** React (Vite), React Router, hand-built "Northstar" design system
  (no UI framework) — deep navy palette, gold/teal accents, Fraunces + Plus Jakarta Sans.
- **Recommendation engine:** custom weighted scorer — 60% skill fit, 30% RIASEC
  (personality) fit, 10% interest fit — with a full matched/missing skill breakdown
  per recommendation (see `backend/src/utils/recommend.js`).

## Project structure

```
career-ai/
├── backend/           Express API + SQLite database + recommendation engine
│   └── src/
│       ├── data/       career catalogue, skill/RIASEC catalogue, seed script
│       ├── routes/     auth, profile, careers, recommendations, admin
│       ├── middleware/ JWT auth guards
│       └── utils/      recommendation engine, auth helpers
└── frontend/          React + Vite app
    └── src/
        ├── pages/       Landing, Login/Register, Onboarding wizard, Dashboard,
        │                Explore, CareerDetail, SavedCareers, Profile, Admin/*
        ├── components/  Navbar, Footer, CareerCard, ScoreRing, Constellation…
        ├── context/     AuthContext, ToastContext
        └── styles/      design tokens + component styles
```

## Running it locally

### 1. Backend (port 5000)

```bash
cd backend
npm install
npm run seed     # populates SQLite with the career catalogue + a demo admin
npm start         # or: npm run dev (auto-restart on changes)
```

The API runs at `http://localhost:5000`. Health check: `GET /api/health`.

A demo admin account is seeded automatically:
- **Email:** `admin@careercompass.ng`
- **Password:** `Admin@12345`

### 2. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api/*` to the backend
on port 5000 (see `frontend/vite.config.js`), so both must be running.

### 3. Production build

```bash
cd frontend
npm run build      # outputs static assets to frontend/dist
```

Serve `frontend/dist` behind any static host / reverse proxy that forwards
`/api/*` to the backend (e.g. Nginx, or Express `express.static` in front of the
same API process).

## How the recommendation engine works

Each user profile has:
- **Skills** — a name + self-rated proficiency (1–5).
- **RIASEC scores** — 0–5 rating for each of the six Holland Code dimensions
  (Realistic, Investigative, Artistic, Social, Enterprising, Conventional),
  collected via the onboarding quiz.
- **Interests / preferred industries** — free-text and selected tags.

Each career in the catalogue (`backend/src/data/careers.js`) has required skills,
nice-to-have skills, a RIASEC profile, salary band and growth outlook.

`backend/src/utils/recommend.js` scores every career against the profile:

1. **Skill fit (60%)** — proficiency-weighted overlap between the user's skills
   and the career's required skills, with a smaller bonus for nice-to-have
   skills. Matched and missing skills are returned so the UI can show an
   explicit skill-gap breakdown.
2. **RIASEC fit (30%)** — how well the user's Holland Code scores align with
   the career's personality profile.
3. **Interest fit (10%)** — whether the user's stated interests or preferred
   industries textually relate to the career.

The three scores are combined into a single 0–100 match score. Every score
returned by the API includes its breakdown — there's no black box.

## Admin panel

Log in with the demo admin account and visit `/admin` to:
- View system stats (users, careers, completed profiles, category breakdown).
- Create, edit, and delete careers in the recommendation catalogue.
- Browse all registered users and their profile-completion status.

## Notes for the report / demo

- The skill and RIASEC catalogues shown in the onboarding wizard are generated
  directly from the career catalogue (`backend/src/data/catalogue.js`), so they
  always stay in sync with what the engine actually understands.
- All scoring logic lives server-side and is stateless per request — nothing is
  cached, so editing a career in the admin panel immediately changes future
  match scores for every user.
