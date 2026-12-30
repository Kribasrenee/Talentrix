# TALENTRIX

AI-powered recruitment and interview management platform built with a **FastAPI** backend and a **React + Vite** frontend, backed by **Supabase (PostgreSQL & Storage)**.

---

## Requirements

- **Python** 3.11+ (with `pip`)
- **Node.js** 20+ and **npm**
- A **Supabase** project (PostgreSQL database, and optionally Supabase Storage for HR JD document uploads)

---

## Project Layout

```text
Talentrix-talentrix-integration/
├── backend/
│   ├── main.py                     # FastAPI entry point, Auth, Profiles, & Job APIs
│   ├── database.py                 # SQLAlchemy + pg8000 PostgreSQL connection
│   ├── dependencies.py             # JWT auth & role guards (hr, candidate, interviewer)
│   ├── models.py                   # User, Job, InterviewerProfile, CandidateProfile, Application, Interview, Notification
│   ├── schemas.py                  # Pydantic request/response schemas
│   ├── requirements.txt            # Python dependencies
│   ├── routers/
│   │   ├── interviewer.py          # Interviewer dashboard, candidates, stages, feedback & notifications
│   │   └── hr_interviews.py        # HR interview scheduling, interviewer profiles & candidate application/resume APIs
│   └── uploads/resumes/            # Local resume storage served at /uploads/resumes/...
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx                 # App routes (Public, Candidate, HR, Interviewer)
        ├── components/             # Shared UI, modals, ThemeToggle & ProtectedRoute
        ├── layouts/                # CandidateLayout, HRLayout, InterviewerLayout
        ├── features/               # Interview progress tracker & candidate profile store
        ├── pages/
        │   ├── Landing.jsx / Login.jsx / Register.jsx
        │   ├── candidate/          # Candidate dashboard, profile, applied jobs, career guidance, settings
        │   ├── hr/                 # HR dashboard, job openings, interviewer management, analytics, past interviews
        │   └── interviewer/        # InterviewerDashboard, CandidateProfiles, InterviewStages
        └── styles/
```

---

## Environment Configuration

### 1. Backend (`backend/.env`)

Create `backend/.env` (do **not** commit this file):

```env
DATABASE_URL=postgresql://your-db-user:your-url-encoded-password@your-host:5432/postgres
HR_ACCESS_CODE=your-hr-access-code
INTERVIEWER_ACCESS_CODE=your-interviewer-access-code
JWT_SECRET_KEY=your-long-random-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

# Optional: required for HR job description (PDF/DOCX) storage in Supabase bucket "jd-documents"
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

> **Note:** URL-encode special characters in your database password (for example, `@` as `%40`). Never expose `SUPABASE_SERVICE_ROLE_KEY` or `JWT_SECRET_KEY` in the frontend.

### 2. Frontend (`frontend/.env`, optional)

By default, the frontend calls `http://127.0.0.1:8000`. Create `frontend/.env` only if you want to override the API URL or configure client-side Supabase keys:

```env
VITE_API_URL=http://127.0.0.1:8000
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## Running Locally

### Start the Backend

```powershell
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

- API base URL: `http://127.0.0.1:8000`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

### Start the Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

- Frontend URL: `http://localhost:5173`

---

## Roles & Modules

1. **Candidate (`/candidate/*`)**
   - Browse published jobs, manage profile/resume, apply to openings, view career guidance, and adjust settings.
2. **HR (`/hr/dashboard/*`)**
   - Create/publish jobs with eligibility criteria and JD PDF/DOCX parsing, manage interviewers, schedule interviews, track interview progress across stages, view analytics, and review past interviews.
   - Registering as HR requires `HR_ACCESS_CODE`.
3. **Interviewer (`/interviewer-dashboard`, `/interviewer/*`)**
   - Registering as Interviewer requires `INTERVIEWER_ACCESS_CODE` and a phone number, and automatically links any HR-created `InterviewerProfile` by email.
   - **Dashboard (`/interviewer-dashboard`):** Assigned candidate counts, upcoming interviews, interactive interview calendar, and HR schedule notifications.
   - **Candidate Profiles & Resumes (`/interviewer/candidates`):** Full candidate profile, skills, AI screening summary, resume preview/download, and interview feedback submission.
   - **Interview Stages (`/interviewer/stages`):** Filter and update assigned interviews across `Application Review`, `HR Round`, `Technical Round`, and `Final Round`.

---

## Verification & Checks

```powershell
# Frontend production build
cd frontend
npm run build

# Frontend interview progress unit tests
node --test src/features/interview-progress/interviewProgress.test.js
```
