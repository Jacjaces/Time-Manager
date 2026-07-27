import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { FleetProvider } from './store/FleetContext'
import { Dashboard } from './pages/Dashboard'
import { Schedules } from './pages/Schedules'
import { Trucks } from './pages/Trucks'
import { Maintenance } from './pages/Maintenance'

export default function App() {
  return (
    <FleetProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="schedules" element={<Schedules />} />
            <Route path="trucks" element={<Trucks />} />
            <Route path="maintenance" element={<Maintenance />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FleetProvider>
  )
}
