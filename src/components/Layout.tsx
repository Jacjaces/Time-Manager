import { NavLink, Outlet } from 'react-router-dom'
import {
  CalendarDays,
  LayoutDashboard,
  RotateCcw,
  Truck,
  Wrench,
} from 'lucide-react'
import { useFleet } from '../store/FleetContext'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/schedules', label: 'Schedules', icon: CalendarDays },
  { to: '/trucks', label: 'Trucks', icon: Truck },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
]

export function Layout() {
  const { resetDemo } = useFleet()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            D&L
          </div>
          <div className="brand-text">
            <div className="brand-name">D&L Marketing</div>
            <div className="brand-tag">Fleet operations</div>
          </div>
        </div>

        <nav className="desktop-nav" aria-label="Primary">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={16} strokeWidth={2.25} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#f7f2e8' }}
            onClick={() => {
              if (confirm('Reset all data to the demo sample?')) resetDemo()
            }}
            title="Reset demo data"
          >
            <RotateCcw size={15} />
            <span className="reset-label">Reset</span>
          </button>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Mobile">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => (isActive ? 'active' : undefined)}
          >
            <Icon size={20} strokeWidth={2.25} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
