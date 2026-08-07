# LifePrint AI

**AI-powered emergency healthcare patient identification system.**

LifePrint AI helps hospitals identify unconscious or unknown patients using a **face image** or **fingerprint image** and instantly surfaces their emergency medical information — allergies, blood group, medications, emergency contact, and hospital history.

Built for a national-level hackathon showcase.

---

## Features

- **Landing page** — hero, about, capabilities, how-it-works, contact, login.
- **Role-based login** — Admin and Doctor, JWT-authenticated.
- **Dashboard** — total patients, emergency searches, registered doctors, recent activity feed, quick actions.
- **Patient registration** — full medical + biometric intake (face & fingerprint images).
- **Emergency search** — two tabs (Search by Face / Search by Fingerprint) with a live scanning animation and ranked match results showing confidence scores.
- **Patient details page** — professional medical record card with biometric panel.
- **Admin panel** — add / edit / delete patients and doctors, search patients by name, phone, blood group, or ID.

## Tech stack

| Layer        | Technology                                             |
|--------------|--------------------------------------------------------|
| Frontend     | React + TypeScript + Vite + Tailwind CSS               |
| Routing      | react-router-dom                                       |
| Icons        | lucide-react                                           |
| Backend      | Python FastAPI + SQLAlchemy + Pydantic                 |
| Database     | SQLite (trivially upgradable to PostgreSQL)            |
| AI / Biometrics | OpenCV, face_recognition (FaceNet/dlib), perceptual fingerprint matching |
| Auth         | JWT (python-jose) + bcrypt passlib                     |

> The React frontend ships with a fully functional in-browser biometric matching simulation (deterministic embeddings + cosine similarity) so the entire UI is demoable without running the Python backend. The FastAPI backend provides the production API with real `face_recognition` embeddings when the native dependencies are installed, and a deterministic fallback otherwise.

## Project structure

```
.
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
├── src/                    # React frontend
│   ├── App.tsx             # routes
│   ├── main.tsx
│   ├── index.css           # theme, glassmorphism, animations
│   ├── types.ts
│   ├── context/AuthContext.tsx
│   ├── lib/                # store, biometric sim, seed data
│   ├── components/         # Navbar, layout, cards, modal, image upload
│   └── pages/              # Landing, Login, Dashboard, Register, Emergency, Details, Admin
└── backend/                # FastAPI backend
    ├── main.py             # app + routes
    ├── config.py
    ├── database.py
    ├── models.py           # SQLAlchemy models
    ├── schemas.py          # Pydantic schemas
    ├── auth.py             # JWT auth
    ├── biometric.py        # face + fingerprint matching engine
    ├── crud.py             # DB operations
    ├── seed.py             # sample data seeder
    └── requirements.txt
```

---

## Setup — Frontend

Requires Node 18+.

```bash
npm install
npm run dev
```

The app runs on the Vite dev server (default http://localhost:5173).

### Demo login credentials

| Role   | Email                   | Password   |
|--------|-------------------------|------------|
| Admin  | admin@lifeprint.ai      | lifeprint  |
| Doctor | priya.nair@lifeprint.ai | lifeprint  |

(Pre-filled in the login form — just click **Sign in**.)

### Build

```bash
npm run build       # production build to dist/
npm run typecheck   # tsc --noEmit
```

---

## Setup — Backend

Requires Python 3.10+.

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# (optional) seed sample patients
python seed.py

# start the API
uvicorn main:app --reload --port 8000
```

Interactive API docs: http://localhost:8000/docs

### Default seeded accounts

- Admin — `admin@lifeprint.ai` / `lifeprint`
- Doctor — `priya.nair@lifeprint.ai` / `lifeprint`
- Doctor — `samuel.lee@lifeprint.ai` / `lifeprint`

### Environment variables

| Variable                  | Default                        | Description                          |
|---------------------------|--------------------------------|--------------------------------------|
| `DATABASE_URL`            | `sqlite:///./lifeprint.db`     | SQLAlchemy DB URL (use Postgres URL to switch) |
| `SECRET_KEY`              | dev secret                     | JWT signing key                      |
| `FACE_MATCH_THRESHOLD`    | `0.55`                         | Cosine-similarity confidence cutoff  |
| `FINGERPRINT_MATCH_THRESHOLD` | `0.50`                    | Fingerprint confidence cutoff        |

### Upgrading to PostgreSQL

1. `pip install psycopg2-binary`
2. Set `DATABASE_URL=postgresql+psycopg2://user:password@host:5432/lifeprint`
3. Remove `check_same_thread` from `models.py` (SQLite-only arg).
4. Restart — tables auto-create on startup.

### Notes on `face_recognition`

`face_recognition` depends on `dlib`, which needs CMake and a C++ compiler. If installation fails on your machine, the backend still runs — `biometric.py` automatically falls back to a deterministic hashing-based embedding so every endpoint remains functional. Install dlib only when you want production-grade facial recognition.

---

## API reference (summary)

| Method | Endpoint                     | Auth        | Description                          |
|--------|------------------------------|-------------|--------------------------------------|
| POST   | `/api/auth/login`            | public      | Returns JWT for admin/doctor         |
| GET    | `/api/auth/me`               | any user    | Current user profile                 |
| GET    | `/api/dashboard`             | any user    | Stats + recent activity              |
| GET    | `/api/patients?q=`           | any user    | List / search patients               |
| GET    | `/api/patients/{id}`         | any user    | Single patient                       |
| POST   | `/api/patients`              | any user    | Register patient (computes embeddings) |
| PUT    | `/api/patients/{id}`         | admin       | Update patient                       |
| DELETE | `/api/patients/{id}`         | admin       | Delete patient                       |
| GET    | `/api/doctors`               | any user    | List doctors                         |
| POST   | `/api/doctors`               | admin       | Add doctor                           |
| PUT    | `/api/doctors/{id}`          | admin       | Update doctor                        |
| DELETE | `/api/doctors/{id}`          | admin       | Delete doctor                        |
| POST   | `/api/emergency/search`      | any user    | Biometric match (face or fingerprint)|
| GET    | `/api/activity`              | any user    | Activity log                         |

---

## Design

- Premium hospital theme — deep navy + medical blue + white palette.
- Glassmorphism cards with backdrop blur.
- Smooth fade / scan / scale animations and micro-interactions.
- Fully mobile responsive with a collapsible sidebar.
- Professional medical UI suitable for a national-level hackathon.

## License

MIT — built for hackathon demonstration purposes.
