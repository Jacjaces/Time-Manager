import { useState, type FormEvent } from 'react'
import { useAuth } from '../store/AuthContext'

export function LoginPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password)
      } else {
        await signUp(email.trim(), password)
        setInfo(
          'Account created. If email confirmation is enabled in Supabase, check your inbox before signing in.',
        )
        setMode('signin')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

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
              Fleet operations · dlbemarkng.app
            </div>
          </div>
        </div>

        <h1>{mode === 'signin' ? 'Sign in' : 'Create staff account'}</h1>
        <p className="auth-lead">
          Transporter schedules, trucks, and maintenance — backed by Supabase.
        </p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && <div className="banner banner-error">{error}</div>}
          {info && <div className="banner banner-info">{info}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Sign up'}
          </button>
        </form>

        <button
          type="button"
          className="btn btn-ghost"
          style={{ marginTop: '0.75rem', width: '100%' }}
          onClick={() => {
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
            setError(null)
            setInfo(null)
          }}
        >
          {mode === 'signin'
            ? 'Need an account? Sign up'
            : 'Already registered? Sign in'}
        </button>
      </div>
    </div>
  )
}
