import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AuthProvider, useAuth } from './store/AuthContext'
import { FleetProvider } from './store/FleetContext'
import { Dashboard } from './pages/Dashboard'
import { Schedules } from './pages/Schedules'
import { Trucks } from './pages/Trucks'
import { Maintenance } from './pages/Maintenance'
import { LoginPage } from './pages/LoginPage'
import { SetupPage } from './pages/SetupPage'

function AppRoutes() {
  const { configured, loading, session } = useAuth()

  if (!configured) return <SetupPage />
  if (loading) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div className="brand-mark" style={{ margin: '0 auto 1rem' }}>
            D&L
          </div>
          <p className="item-meta">Loading D&L Marketing…</p>
        </div>
      </div>
    )
  }
  if (!session) return <LoginPage />

  return (
    <FleetProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="schedules" element={<Schedules />} />
          <Route path="trucks" element={<Trucks />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FleetProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
