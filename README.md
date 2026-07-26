# RAM Legal Solutions — Case Management CRM

A lightweight, single-user CRM for an advocate's practice: clients, matters (cases), and tasks with hearing-date tracking. Built with Next.js (App Router), TypeScript, Supabase (Postgres + Auth), and Tailwind CSS.

## Features

- **Auth** — Supabase email/password login, single advocate account. All routes are protected by default (`src/proxy.ts`).
- **Dashboard** — this week's open tasks (with overdue highlighted in red), hearings in the next 14 days, and a quick-add task form.
- **Clients** — list, create, view, edit. Each client shows its matters.
- **Matters** — list (filterable by status), create, view, edit. Includes case reference, court, matter type, status, next hearing date, notes, and a Google Drive folder link. Each matter shows and manages its own tasks.
- **Tasks** — global list with Open / Completed / All tabs, inline add, checkbox to mark done, delete.
- **Dark mode** — automatic, follows the OS/browser `prefers-color-scheme`.

## Tech stack

- Next.js 16 (App Router, Server Components, Server Actions)
- TypeScript
- Supabase (Postgres, Auth, Row Level Security)
- Tailwind CSS v4
- `date-fns` for date handling

## Project structure

```
src/
  app/
    (dashboard)/          Protected app shell (sidebar layout)
      page.tsx            Dashboard
      clients/            Clients list, [id] detail, [id]/edit, new
      matters/            Matters list, [id] detail, [id]/edit, new
      tasks/              Tasks list
    actions/               Server Actions (clients.ts, matters.ts, tasks.ts, auth.ts)
    login/                 Login page + sign-in action
  components/              Shared UI (Sidebar, forms, TaskCheckbox, DeleteButton)
  lib/supabase/            Supabase client factories (browser, server, proxy/session refresh)
  proxy.ts                 Route protection (Next.js 16 "proxy", formerly "middleware")
  types/                   Shared TypeScript types
supabase/
  schema.sql               Table definitions, indexes, RLS policies
  seed.sql                 Sample clients/matters/tasks for local testing
```

## 1. Supabase setup

Your project is already provisioned:

- Project URL: `https://zvofpsiemgzllpjkanec.supabase.co`
- Anon key: already in `.env.local` (see below)

### Create the database schema

1. Open your project at [supabase.com/dashboard](https://supabase.com/dashboard) → **SQL Editor** → **New query**.
2. Paste the contents of `supabase/schema.sql` and run it. This creates the `clients`, `matters`, and `tasks` tables, adds indexes, enables Row Level Security, and adds policies so only signed-in users can read/write data.
3. (Optional, for testing) Paste the contents of `supabase/seed.sql` and run it to insert a handful of sample clients, matters, and tasks. Dates are relative to today, so seeded tasks/hearings will immediately show up on the dashboard.

> The app currently uses the **anon key only** — it cannot run SQL migrations for you. Steps 1–3 must be done once, manually, in the Supabase SQL Editor.

### Create your advocate login

This app has no public sign-up screen (single-user by design). Create your own account:

1. In the Supabase dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your email and a password, and confirm the user (check "Auto Confirm User" if offered).
3. Use those credentials to sign in at `/login`.

## 2. Environment variables

`.env.local` is already created in the project root with:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://zvofpsiemgzllpjkanec.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

`.env.local` is git-ignored, so it won't be committed. `.env.example` is included as a template for any other environment (e.g. a second Supabase project).

## 3. Run locally

```bash
npm install   # already done if you're continuing this build
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login`. Sign in with the user you created in Supabase Auth.

Other scripts:

```bash
npm run build   # production build
npm run start   # run the production build locally
npm run lint    # ESLint
```

## 4. Deploying to Vercel

1. Push this project to a GitHub (or GitLab/Bitbucket) repository.
   ```bash
   git init
   git add .
   git commit -m "Initial commit: RAM Legal Solutions CRM"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. When prompted for environment variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://zvofpsiemgzllpjkanec.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (the anon key from `.env.local`)
4. Click **Deploy**. Vercel will run `npm run build` automatically.
5. Once deployed, visit your Vercel URL and sign in with the same Supabase Auth user you created earlier.

No further configuration is needed — Supabase Auth cookies work the same way in production as in local dev via `@supabase/ssr`.

### Keeping the schema in sync

If you change `supabase/schema.sql` later (new columns, tables, etc.), re-run the changed statements in the Supabase SQL Editor. There is no automatic migration runner in this project — for a single-user app this manual step is simplest and avoids needing a service-role key in CI.

## Notes on design decisions

- **Single-user RLS**: policies grant full access to any `authenticated` request rather than scoping by `user_id`, since the brief is a single advocate. If you ever add more users, you'll want to add a `user_id` column to each table and tighten the policies.
- **Server Actions over API routes**: all mutations (create/update/delete/toggle) are plain Next.js Server Actions in `src/app/actions/`, called directly from forms and buttons — no separate REST/API layer to maintain.
- **Deleting clients/matters with dependent records**: the database's foreign keys will reject deleting a client that still has matters, or a matter that still has tasks. The UI surfaces this as a friendly error instead of a crash — remove/reassign the dependent records first.
