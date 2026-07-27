# Deploy D&L Marketing Fleet to dlbemarkng.app

Production stack: **Vite React app** → **Vercel** (domain `dlbemarkng.app`) + **Supabase** (Auth + Postgres).

**Supabase project:** `mowguempkcwjdwxptjde`  
**API URL:** `https://mowguempkcwjdwxptjde.supabase.co`

## 1. Apply database schema (required once)

1. Open the [SQL Editor](https://supabase.com/dashboard/project/mowguempkcwjdwxptjde/sql/new)
2. Paste and run the full contents of `supabase/migrations/20260727120000_init.sql`
3. Confirm tables exist: `trucks`, `schedules`, `maintenance`

## 2. API keys

Env vars (already in `.env` / `.env.example` for this project):

- `VITE_SUPABASE_URL` = `https://mowguempkcwjdwxptjde.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = publishable key (`sb_publishable_…`)

Auth settings (recommended):

- Authentication → Providers → Email enabled
- For faster staff onboarding, you may disable **Confirm email**
- Site URL: `https://dlbemarkng.app`
- Redirect URLs: `https://dlbemarkng.app/**`, `http://localhost:5173/**`

## 3. Local run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, sign up a staff account, then use **Reset** once to load sample fleet data.

## 4. Deploy on Vercel (dlbemarkng.app)

1. Push / merge this branch to GitHub.
2. Import the repo in [vercel.com](https://vercel.com) (Framework Preset: Vite).
3. Add Environment Variables (Production) — same as `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.
5. Project → **Settings → Domains** → add `dlbemarkng.app` (and optional `www`)
6. At your DNS host, add the records Vercel shows (usually apex `A` → `76.76.21.21`)

CLI:

```bash
npx vercel --prod
npx vercel domains add dlbemarkng.app
```

## 5. Go-live checklist

- [ ] Migration applied in Supabase SQL Editor
- [ ] Env vars set on Vercel (publishable key, not secret)
- [ ] Domain `dlbemarkng.app` verified
- [ ] Staff user can sign in
- [ ] Reset demo data or enter real trucks/schedules
- [ ] Rotate any secret key that was shared outside a secure channel
