export function SetupPage() {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="brand" style={{ marginBottom: '1.25rem' }}>
          <div className="brand-mark" aria-hidden>
            D&L
          </div>
          <div className="brand-text">
            <div className="brand-name" style={{ color: 'var(--ink)' }}>
              D&L Marketing
            </div>
            <div className="brand-tag" style={{ color: 'var(--ink-soft)' }}>
              Setup required
            </div>
          </div>
        </div>

        <h1>Connect Supabase</h1>
        <p className="auth-lead">
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, then
          run the SQL migration so the app can go live on{' '}
          <strong>dlbemarkng.app</strong>.
        </p>

        <ol className="setup-steps">
          <li>
            Create a project at{' '}
            <a href="https://supabase.com" target="_blank" rel="noreferrer">
              supabase.com
            </a>
          </li>
          <li>
            In SQL Editor, run{' '}
            <code>supabase/migrations/20260727120000_init.sql</code>
          </li>
          <li>
            Copy Project URL and anon key into <code>.env</code> (local) or Vercel
            env vars (production)
          </li>
          <li>
            Create a staff user (Sign up in the app, or Authentication → Users)
          </li>
          <li>
            Deploy to Vercel and attach domain <code>dlbemarkng.app</code>
          </li>
        </ol>

        <p className="item-meta">
          Full steps are in <code>DEPLOY.md</code>.
        </p>
      </div>
    </div>
  )
}
