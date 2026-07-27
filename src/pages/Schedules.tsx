import { useMemo, useState, type FormEvent } from 'react'
import { addDays, format, isToday } from 'date-fns'
import { ArrowRight, Clock3, Pencil, Plus, Trash2 } from 'lucide-react'
import { Modal } from '../components/Modal'
import { useFleet } from '../store/FleetContext'
import type { ScheduleLoad } from '../types'

type FormState = {
  truckId: string
  date: string
  origin: string
  destination: string
  estimatedHours: string
  completed: boolean
  notes: string
}

const emptyForm = (): FormState => ({
  truckId: '',
  date: format(new Date(), 'yyyy-MM-dd'),
  origin: '',
  destination: '',
  estimatedHours: '2',
  completed: false,
  notes: '',
})

export function Schedules() {
  const {
    trucks,
    schedules,
    addSchedule,
    updateSchedule,
    removeSchedule,
    toggleScheduleComplete,
    getTruck,
  } = useFleet()

  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(new Date(), i)
        return {
          key: format(date, 'yyyy-MM-dd'),
          dow: isToday(date) ? 'Today' : format(date, 'EEE'),
          dom: format(date, 'd'),
        }
      }),
    [],
  )

  const [selectedDay, setSelectedDay] = useState(days[0].key)
  const [filterTruck, setFilterTruck] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ScheduleLoad | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const dayLoads = schedules
    .filter((s) => s.date === selectedDay)
    .filter((s) => filterTruck === 'all' || s.truckId === filterTruck)
    .sort((a, b) => {
      const ta = getTruck(a.truckId)?.regNumber ?? ''
      const tb = getTruck(b.truckId)?.regNumber ?? ''
      return ta.localeCompare(tb) || a.origin.localeCompare(b.origin)
    })

  const loadsByTruck = useMemo(() => {
    const map = new Map<string, ScheduleLoad[]>()
    for (const load of dayLoads) {
      const list = map.get(load.truckId) ?? []
      list.push(load)
      map.set(load.truckId, list)
    }
    return map
  }, [dayLoads])

  const uniqueTruckIds = [...new Set([...loadsByTruck.keys()])]
  const orderedTrucks =
    filterTruck === 'all'
      ? trucks.filter((t) => uniqueTruckIds.includes(t.id))
      : trucks.filter((t) => t.id === filterTruck)

  function openCreate() {
    setEditing(null)
    setForm({
      ...emptyForm(),
      date: selectedDay,
      truckId: filterTruck !== 'all' ? filterTruck : trucks[0]?.id ?? '',
    })
    setModalOpen(true)
  }

  function openEdit(load: ScheduleLoad) {
    setEditing(load)
    setForm({
      truckId: load.truckId,
      date: load.date,
      origin: load.origin,
      destination: load.destination,
      estimatedHours: String(load.estimatedHours),
      completed: load.completed,
      notes: load.notes ?? '',
    })
    setModalOpen(true)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.truckId || !form.origin.trim() || !form.destination.trim()) return
    const hours = Number(form.estimatedHours)
    if (!Number.isFinite(hours) || hours <= 0) return

    const payload = {
      truckId: form.truckId,
      date: form.date,
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      estimatedHours: hours,
      completed: form.completed,
      notes: form.notes.trim() || undefined,
    }

    if (editing) {
      updateSchedule(editing.id, payload)
    } else {
      addSchedule(payload)
    }
    setModalOpen(false)
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Schedules</h1>
          <p>
            Plan loads up to a week ahead. Entries are grouped per truck for the
            selected day.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Add load
        </button>
      </div>

      <div className="day-tabs" role="tablist" aria-label="Schedule week">
        {days.map((day) => {
          const count = schedules.filter((s) => s.date === day.key).length
          return (
            <button
              key={day.key}
              type="button"
              role="tab"
              aria-selected={selectedDay === day.key}
              className={`day-tab${selectedDay === day.key ? ' active' : ''}${
                count > 0 ? ' has-loads' : ''
              }`}
              onClick={() => setSelectedDay(day.key)}
            >
              <span className="dow">{day.dow}</span>
              <span className="dom">{day.dom}</span>
            </button>
          )
        })}
      </div>

      <div className="filters">
        <button
          type="button"
          className={`chip${filterTruck === 'all' ? ' active' : ''}`}
          onClick={() => setFilterTruck('all')}
        >
          All trucks
        </button>
        {trucks.map((truck) => (
          <button
            key={truck.id}
            type="button"
            className={`chip${filterTruck === truck.id ? ' active' : ''}`}
            onClick={() => setFilterTruck(truck.id)}
          >
            {truck.regNumber}
          </button>
        ))}
      </div>

      {orderedTrucks.length === 0 || dayLoads.length === 0 ? (
        <div className="empty-state">
          <strong>No loads this day</strong>
          Add a destination run for one of your trucks.
        </div>
      ) : (
        orderedTrucks.map((truck) => {
          const loads = loadsByTruck.get(truck.id) ?? []
          if (loads.length === 0) return null
          return (
            <section key={truck.id} className="truck-group">
              <div className="truck-group-header">
                <div>
                  <h3>{truck.regNumber}</h3>
                  <div className="item-meta">
                    {truck.driverName}
                    {truck.driverStatus === 'on_leave' ? ' · On leave' : ''}
                  </div>
                </div>
                <span className="badge badge-pending">
                  {loads.length} load{loads.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="list-stack">
                {loads.map((load) => (
                  <article key={load.id} className="item-row">
                    <div>
                      <div className="item-row-head">
                        <div className="route-line">
                          <span>{load.origin}</span>
                          <ArrowRight className="route-arrow" size={16} />
                          <span>{load.destination}</span>
                        </div>
                        <span
                          className={`badge ${
                            load.completed ? 'badge-done' : 'badge-pending'
                          }`}
                        >
                          {load.completed ? 'Completed' : 'Open'}
                        </span>
                      </div>
                      <div className="item-meta" style={{ marginTop: '0.45rem' }}>
                        <Clock3
                          size={14}
                          style={{ verticalAlign: '-2px', marginRight: 4 }}
                        />
                        Est. {load.estimatedHours}h to complete
                        {load.notes ? ` · ${load.notes}` : ''}
                      </div>
                    </div>
                    <div className="row-actions">
                      <label className="check-toggle">
                        <input
                          type="checkbox"
                          checked={load.completed}
                          onChange={() => toggleScheduleComplete(load.id)}
                        />
                        Done
                      </label>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => openEdit(load)}
                        aria-label="Edit load"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        onClick={() => {
                          if (confirm('Remove this load?')) removeSchedule(load.id)
                        }}
                        aria-label="Remove load"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )
        })
      )}

      {modalOpen && (
        <Modal
          title={editing ? 'Edit load' : 'Add load'}
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="sch-truck">Truck</label>
              <select
                id="sch-truck"
                value={form.truckId}
                onChange={(e) => setForm((f) => ({ ...f, truckId: e.target.value }))}
                required
              >
                <option value="" disabled>
                  Select truck
                </option>
                {trucks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.regNumber} — {t.driverName}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="sch-date">Date</label>
              <input
                id="sch-date"
                type="date"
                value={form.date}
                min={format(new Date(), 'yyyy-MM-dd')}
                max={format(addDays(new Date(), 6), 'yyyy-MM-dd')}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="sch-origin">Origin</label>
              <input
                id="sch-origin"
                value={form.origin}
                onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
                placeholder="Pickup location"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="sch-dest">Destination</label>
              <input
                id="sch-dest"
                value={form.destination}
                onChange={(e) =>
                  setForm((f) => ({ ...f, destination: e.target.value }))
                }
                placeholder="Drop-off location"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="sch-hours">Est. hours</label>
                <input
                  id="sch-hours"
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={form.estimatedHours}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, estimatedHours: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="form-field" style={{ justifyContent: 'flex-end' }}>
                <label className="check-toggle" style={{ marginTop: '1.6rem' }}>
                  <input
                    type="checkbox"
                    checked={form.completed}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, completed: e.target.checked }))
                    }
                  />
                  Load completed
                </label>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="sch-notes">Notes (optional)</label>
              <textarea
                id="sch-notes"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Special instructions"
              />
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editing ? 'Save changes' : 'Add load'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
