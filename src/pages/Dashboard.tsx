import { format, addDays, isToday, parseISO } from 'date-fns'
import { ArrowRight, CheckCircle2, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFleet } from '../store/FleetContext'

export function Dashboard() {
  const { trucks, schedules, maintenance, getTruck } = useFleet()

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const todayLoads = schedules.filter((s) => s.date === todayStr)
  const completedToday = todayLoads.filter((s) => s.completed).length
  const activeDrivers = trucks.filter((t) => t.driverStatus === 'active').length
  const dueService = maintenance.filter((m) => {
    const next = m.lastServiceKm + m.serviceIntervalKm
    return m.currentKilometers >= next
  }).length

  const upcoming = [...schedules]
    .filter((s) => s.date >= todayStr && !s.completed)
    .sort((a, b) => a.date.localeCompare(b.date) || a.origin.localeCompare(b.origin))
    .slice(0, 5)

  const weekEnd = format(addDays(new Date(), 6), 'yyyy-MM-dd')
  const weekLoads = schedules.filter((s) => s.date >= todayStr && s.date <= weekEnd)

  return (
    <>
      <section className="hero-banner">
        <h1>D&L Marketing</h1>
        <p>
          Transporter management for daily loads, fleet readiness, and vehicle
          service — plan up to a week ahead.
        </p>
      </section>

      <div className="stats-grid">
        <div className="stat-tile">
          <div className="stat-label">Trucks</div>
          <div className="stat-value">{trucks.length}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Today&apos;s loads</div>
          <div className="stat-value">
            {completedToday}/{todayLoads.length}
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Active drivers</div>
          <div className="stat-value">{activeDrivers}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Service due</div>
          <div className="stat-value">{dueService}</div>
        </div>
      </div>

      <section className="section-block">
        <div className="page-header" style={{ marginBottom: '0.75rem' }}>
          <div>
            <h2>Upcoming loads</h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--ink-soft)' }}>
              {weekLoads.length} scheduled over the next 7 days
            </p>
          </div>
          <Link to="/schedules" className="btn btn-secondary btn-sm">
            Open schedules
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="empty-state">
            <strong>No open loads</strong>
            Add loads on the Schedules page for the week ahead.
          </div>
        ) : (
          <div className="list-stack">
            {upcoming.map((load) => {
              const truck = getTruck(load.truckId)
              const dateLabel = isToday(parseISO(load.date))
                ? 'Today'
                : format(parseISO(load.date), 'EEE d MMM')
              return (
                <article key={load.id} className="item-row">
                  <div>
                    <div className="item-row-head">
                      <div className="item-title">{truck?.regNumber ?? 'Unassigned'}</div>
                      <span className="badge badge-pending">{dateLabel}</span>
                    </div>
                    <div className="route-line" style={{ marginTop: '0.45rem' }}>
                      <span>{load.origin}</span>
                      <ArrowRight className="route-arrow" size={16} />
                      <span>{load.destination}</span>
                    </div>
                    <div className="item-meta" style={{ marginTop: '0.35rem' }}>
                      <Clock3 size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                      Est. {load.estimatedHours}h
                      {truck ? ` · ${truck.driverName}` : ''}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="section-block">
        <div className="page-header" style={{ marginBottom: '0.75rem' }}>
          <div>
            <h2>Fleet snapshot</h2>
          </div>
          <Link to="/trucks" className="btn btn-secondary btn-sm">
            Manage trucks
          </Link>
        </div>
        <div className="list-stack">
          {trucks.map((truck) => (
            <article key={truck.id} className="item-row">
              <div>
                <div className="item-row-head">
                  <div className="item-title">{truck.regNumber}</div>
                  <span
                    className={`badge ${
                      truck.driverStatus === 'active' ? 'badge-active' : 'badge-leave'
                    }`}
                  >
                    {truck.driverStatus === 'active' ? 'Active' : 'On leave'}
                  </span>
                </div>
                <div className="item-meta" style={{ marginTop: '0.35rem' }}>
                  {truck.description}
                </div>
                <div className="item-meta">{truck.driverName}</div>
              </div>
              <div className="row-actions">
                {todayLoads.some((s) => s.truckId === truck.id && s.completed) && (
                  <span className="badge badge-done">
                    <CheckCircle2 size={12} /> Done today
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
