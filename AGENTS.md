# Time-Manager / D&L Marketing — Fleet Manager

## Cursor Cloud specific instructions

This repository is a single client-side SPA (no backend, no database). App state is
persisted only in the browser via `localStorage` (key `dl-marketing-fleet-v1`), so there
are no services, migrations, or external dependencies to start.

- Stack: React 19 + React Router 7 + Vite 8 + TypeScript, package manager is npm. Node 22 works.
- Standard commands live in `package.json` (`dev`, `build`, `lint`, `preview`); use those rather than duplicating them.
- Dev server: `npm run dev` serves on port `5173` (`vite.config.ts` sets `host: true`, so it is also reachable on the VM's network IP). Production smoke test: `npm run build` then `npm run preview` on port `4173`.
- Lint is `oxlint` (`npm run lint`). One pre-existing `react/only-export-components` warning in `src/store/FleetContext.tsx` is expected and non-blocking (exit 0).
- There is no automated test suite (no Vitest/Jest/Playwright, no `test` script, no CI workflows). Validate changes manually in the browser and via `npm run build`.
- Sample South African fleet data seeds on first visit; the **Reset** button in the top bar restores it. To exercise a clean first-run, clear `localStorage` for the origin.

Note: on `main` the app code currently lives in the open PR branch
`cursor/dl-marketing-fleet-demo-14d3`; until that merges, a fresh `main` checkout contains
only `README.md`. The startup update script guards for a missing `package.json` accordingly.
