# Time-Manager / D&L Marketing — Fleet Manager

## Cursor Cloud specific instructions

Supabase-backed SPA. Fleet data lives in Postgres (trucks, schedules, maintenance);
auth is Supabase email/password. Without `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`
the UI shows the setup screen instead of the app.

- Stack: React 19 + React Router 7 + Vite 8 + TypeScript + `@supabase/supabase-js`, npm, Node 22.
- Schema: `supabase/migrations/20260727120000_init.sql` (run in Supabase SQL Editor).
- Env: copy `.env.example` → `.env` for local; Vercel production env for `dlbemarkng.app`.
- Commands: `npm run dev` (5173), `npm run build`, `npm run preview` (4173), `npm run lint` (oxlint).
- Deploy docs: `DEPLOY.md` (Vercel + domain `dlbemarkng.app`). Config: `vercel.json` SPA rewrites.
- No automated test suite. Validate with `npm run build` and manual browser checks when credentials exist.
- **Reset** reloads sample fleet rows via Supabase (requires signed-in user + RLS policies from the migration).

Note: app code is on branch `cursor/dl-marketing-fleet-demo-14d3` until merged to `main`.
