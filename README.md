# D&L Marketing — Fleet Manager

Transporter management for **D&L Marketing** — schedules, trucks, and maintenance.

- **Frontend:** React + Vite (Android / iOS / Windows via browser)
- **Backend:** [Supabase](https://supabase.com) (Auth + Postgres)
- **Production domain:** [dlbemarkng.app](https://dlbemarkng.app)

## Features

- **Schedules** — plan loads up to 7 days ahead, multiple entries per day, grouped by truck
- **Trucks** — registration, description, driver, active / on leave
- **Maintenance** — kilometres, service intervals, out-of-schedule notes
- **Staff sign-in** — Supabase email/password auth

## Quick start (local)

1. Create a Supabase project and run `supabase/migrations/20260727120000_init.sql`
2. Copy env vars:

```bash
cp .env.example .env
```

3. Install and run:

```bash
npm install
npm run dev
```

## Deploy to dlbemarkng.app

See **[DEPLOY.md](./DEPLOY.md)** for Supabase setup, Vercel env vars, and DNS for `dlbemarkng.app`.

```bash
npm run build
npx vercel --prod
```
