# Deploy D&L Marketing Fleet to dlbemarkng.app

Production stack: **Vite React app** → **Vercel** (domain `dlbemarkng.app`) + **Supabase** (Auth + Postgres).

## 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the full contents of:
   `supabase/migrations/20260727120000_init.sql`
3. In **Project Settings → API**, copy:
   - Project URL → `VITE_SUPABASE_URL`
   - `anon` `public` key → `VITE_SUPABASE_ANON_KEY`
4. Auth settings (recommended for staff app):
   - Authentication → Providers → Email enabled
   - For faster staff onboarding, you may disable **Confirm email** under Authentication → Providers → Email
5. Optional: Authentication → URL configuration
   - Site URL: `https://dlbemarkng.app`
   - Redirect URLs: `https://dlbemarkng.app/**`, `http://localhost:5173/**`

## 2. Local run with Supabase

```bash
cp .env.example .env
# fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

npm install
npm run dev
```

Open `http://localhost:5173`, sign up a staff account, then use **Reset** once to load sample fleet data.

## 3. Deploy on Vercel (dlbemarkng.app)

1. Push this branch / merge to GitHub.
2. Import the repo in [vercel.com](https://vercel.com) (Framework Preset: Vite).
3. Add Environment Variables (Production):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.
5. Project → **Settings → Domains** → add:
   - `dlbemarkng.app`
   - `www.dlbemarkng.app` (optional, redirect to apex)
6. At your DNS host for `dlbemarkng.app`, add the records Vercel shows (usually):
   - Apex `A` → `76.76.21.21`
   - or the `CNAME` Vercel provides for `www`

CLI alternative (after `npx vercel login`):

```bash
npx vercel --prod
npx vercel domains add dlbemarkng.app
```

`vercel.json` already configures SPA rewrites so client routes (`/schedules`, `/trucks`, `/maintenance`) work on refresh.

## 4. Go-live checklist

- [ ] Migration applied in Supabase
- [ ] Env vars set on Vercel
- [ ] Domain `dlbemarkng.app` verified
- [ ] Staff user can sign in
- [ ] Reset demo data or enter real trucks/schedules
- [ ] Supabase Auth Site URL points at `https://dlbemarkng.app`
