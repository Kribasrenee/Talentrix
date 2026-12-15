# TALENTRIX

Starter structure for TALENTRIX, an AI-powered recruitment and interview management system. The project uses a modular monolith: the React client, Express API, and AI modules live in one repository and are not separate services.

## Requirements

- Node.js 20 or later and npm
- A Supabase project (PostgreSQL and Supabase Auth)

## Configure environment

Create `client/.env` and `server/.env` using the variables below. Do not commit these files.

`client/.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

`server/.env`:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

Use the Supabase project URL and public anon key from your project's API settings. Never put a Supabase service-role key in the client or commit credentials.

## Run the frontend

In a terminal:

```powershell
cd TALENTRIX\client
npm install
npm run dev
```

Vite serves the client at `http://localhost:5173`.

## Run the backend

In a second terminal:

```powershell
cd TALENTRIX\server
npm install
npm run dev
```

The Express API listens at `http://localhost:5000` by default. Check `http://localhost:5000/api/health` to verify it is running.

## Supabase roles

The API starter validates bearer tokens with Supabase Auth. Its role middleware reads `app_metadata.role` and supports `admin`, `hr`, `candidate`, and `interviewer`. Assign trusted roles in Supabase from a secure administrative context; users must not be allowed to set their own `app_metadata`.

## Project layout

- `client/`: React + Vite frontend
- `server/`: Express API, organized by application module
- `ai/`: in-process AI module placeholders for resume screening and feedback summaries

This is a starter scaffold only; feature workflows, database schema, and AI implementations are intentionally not included.
