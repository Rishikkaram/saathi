# Saathi — Pregnancy Companion (Week 1-2 scaffold)

This is the starting point for your app: sign up, log in, and a dashboard
that shows a pregnancy-week progress ring. Everything else in the roadmap
(symptom tracker, AI assistant, nutrition log) plugs into this foundation.

## What's here

- **React + Vite** frontend (fast dev server, simple build)
- **React Router** for navigation (`/login`, `/signup`, `/dashboard`)
- **Supabase** for auth + database (free tier is plenty for this)
- A `profiles` table storing each user's due date (more fields later)
- A custom "week ring" visual — this is your app's signature look, reuse it elsewhere

## Step 1 — Create your Supabase project

1. Go to https://supabase.com and sign up (free).
2. Click **New Project**. Pick a name, a database password (save it somewhere), and a region close to you (e.g. Mumbai/Singapore).
3. Wait ~2 minutes for it to provision.
4. In your project, go to **SQL Editor** → **New query**, paste in the contents of `supabase/schema.sql` from this project, and run it. This creates the `profiles` table.
5. Go to **Project Settings → API**. Copy the **Project URL** and the **anon public** key.

## Step 2 — Configure your local project

1. Copy the env template:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and paste in your Project URL and anon key from Step 1.

## Step 3 — Install and run

You'll need [Node.js](https://nodejs.org) installed (v18+).

```bash
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). You should see
the login screen. Click "Create an account", sign up with any email/password,
optionally add a due date, and you'll land on the dashboard.

> Note: by default Supabase requires email confirmation before a user can
> log in. For faster local testing, go to **Authentication → Providers → Email**
> in your Supabase dashboard and toggle off "Confirm email" while you're developing.
> Turn it back on before you ship to real users.

## Project structure

```
src/
  lib/
    supabaseClient.js   — connects to your Supabase project
    AuthContext.jsx      — tracks who's logged in, app-wide
  components/
    Navbar.jsx
    ProtectedRoute.jsx   — redirects to /login if not signed in
    WeekRing.jsx          — the circular week-progress visual
  pages/
    Login.jsx
    Signup.jsx
    Dashboard.jsx
```

## Where to go next (Week 3-4)

Add a `symptoms` table in Supabase (id, user_id, symptom, severity, logged_at),
then build a `SymptomTracker.jsx` page the same way `Dashboard.jsx` was built:
fetch with `supabase.from('symptoms').select()`, insert new entries with
`supabase.from('symptoms').insert()`, and show them in a list or simple chart.

When you're ready for that, open this project in VS Code, install the
Claude Code extension (or run `claude` in the terminal here), and ask it to
build the symptom tracker feature — point it at this README and the
`Dashboard.jsx` file so it matches the existing patterns and design tokens
in `src/index.css`.
