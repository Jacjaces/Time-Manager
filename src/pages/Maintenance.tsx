import { useMemo, useState, type FormEvent } from 'react'
import { AlertTriangle, Pencil, Plus, StickyNote, Trash2 } from 'lucide-react'
import { Modal } from '../components/Modal'
import { useFleet } from '../store/FleetContext'
import type { MaintenanceRecord } from '../types'

type FormState = {
  truckId: string
  startKilometers: string
  currentKilometers: string
  serviceIntervalKm: string
  lastServiceKm: string
}

const emptyForm = (): FormState => ({
  truckId: '',
  startKilometers: '',
  currentKilometers: '',
  serviceIntervalKm: '10000',
  lastServiceKm: '',
})

function serviceProgress(m: MaintenanceRecord) {
  const nextDue = m.lastServiceKm + m.serviceIntervalKm
  const sinceLast = m.currentKilometers - m.lastServiceKm
  const pct = Math.min(100, Math.max(0, (sinceLast / m.serviceIntervalKm) * 100))
  const overdue = m.currentKilometers >= nextDue
  const remaining = nextDue - m.currentKilometers
  return { nextDue, pct, overdue, remaining }
}

export function Maintenance() {
  const {
    trucks,
    maintenance,
    addMaintenance,
    updateMaintenance,
    removeMaintenance,
    addMaintenanceNote,
    removeMaintenanceNote,
    getTruck,
  } = useFleet()

  const [modalOpen, setModalOpen] = useState(false)
  const [noteModalId, setNoteModalId] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')
  const [editing, setEditing] = useState<MaintenanceRecord | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const trucksWithoutMaint = useMemo(
    () => trucks.filter((t) => !maintenance.some((m) => m.truckId === t.id)),
    [trucks, maintenance],
  )

  const sorted = [...maintenance].sort((a, b) => {
    const pa = serviceProgress(a)
    const pb = serviceProgress(b)
    if (pa.overdue !== pb.overdue) return pa.overdue ? -1 : 1
    return pa.remaining - pb.remaining
  })

  function openCreate() {
    setEditing(null)
    const first = trucksWithoutMaint[0]
    setForm({
      ...emptyForm(),
      truckId: first?.id ?? '',
    })
    setModalOpen(true)
  }

  function openEdit(record: MaintenanceRecord) {
    setEditing(record)
    setForm({
      truckId: record.truckId,
      startKilometers: String(record.startKilometers),
      currentKilometers: String(record.currentKilometers),
      serviceIntervalKm: String(record.serviceIntervalKm),
      lastServiceKm: String(record.lastServiceKm),
    })
    setModalOpen(true)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const startKilometers = Number(form.startKilometers)
    const currentKilometers = Number(form.currentKilometers)
    const serviceIntervalKm = Number(form.serviceIntervalKm)
    const lastServiceKm = Number(form.lastServiceKm)
    if (
      !form.truckId ||
      ![startKilometers, currentKilometers, serviceIntervalKm, lastServiceKm].every(
        (n) => Number.isFinite(n) && n >= 0,
      )
    ) {
      return
    }

    const payload = {
      truckId: form.truckId,
      startKilometers,
      currentKilometers,
      serviceIntervalKm,
      lastServiceKm,
    }

    if (editing) {
      updateMaintenance(editing.id, payload)
    } else {
      addMaintenance(payload)
    }
    setModalOpen(false)
  }

  function handleAddNote(e: FormEvent) {
    e.preventDefault()
    if (!noteModalId || !noteText.trim()) return
    addMaintenanceNote(noteModalId, noteText.trim())
    setNoteText('')
    setNoteModalId(null)
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Maintenance</h1>
          <p>
            Track start kilometres, service intervals, and out-of-schedule
            repair notes per vehicle.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
          disabled={trucks.length === 0}
        >
          <Plus size={18} />
          Add vehicle service
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state">
          <strong>No maintenance records</strong>
          Add a vehicle to the service register with its kilometre baseline.
        </div>
      ) : (
        <div className="list-stack">
          {sorted.map((record) => {
            const truck = getTruck(record.truckId)
            const { nextDue, pct, overdue, remaining } = serviceProgress(record)
            return (
              <article key={record.id} className="item-row">
                <div>
                  <div className="item-row-head">
                    <div className="item-title">
                      {truck?.regNumber ?? 'Removed truck'}
                    </div>
                    <span className={`badge ${overdue ? 'badge-due' : 'badge-ok'}`}>
                      {overdue ? (
                        <>
                          <AlertTriangle size={12} /> Service due
                        </>
                      ) : (
                        `${remaining.toLocaleString()} km to service`
                      )}
                    </span>
                  </div>
                  <div className="item-meta" style={{ marginTop: '0.35rem' }}>
                    {truck?.description ?? '—'}
                  </div>
                  <div className="km-figures">
                    <span>
                      Start <strong>{record.startKilometers.toLocaleString()} km</strong>
                    </span>
                    <span>
                      Current{' '}
                      <strong>{record.currentKilometers.toLocaleString()} km</strong>
                    </span>
                    <span>
                      Interval{' '}
                      <strong>
                        every {record.serviceIntervalKm.toLocaleString()} km
                      </strong>
                    </span>
                    <span>
                      Next due <strong>{nextDue.toLocaleString()} km</strong>
                    </span>
                  </div>
                  <div className="progress-track" aria-hidden>
                    <div
                      className={`progress-fill${overdue ? ' overdue' : ''}`}
                      style={{ width: `${overdue ? 100 : pct}%` }}
                    />
                  </div>
                  {record.notes.length > 0 && (
                    <ul className="notes-list">
                      {record.notes.map((note, idx) => (
                        <li key={`${record.id}-note-${idx}`}>
                          <span>{note}</span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            onClick={() => removeMaintenanceNote(record.id, idx)}
                            aria-label="Remove note"
                          >
                            <Trash2 size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setNoteModalId(record.id)
                      setNoteText('')
                    }}
                  >
                    <StickyNote size={14} />
                    Add note
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => openEdit(record)}
                    aria-label="Edit maintenance"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => {
                      if (confirm('Remove this maintenance record?')) {
                        removeMaintenance(record.id)
                      }
                    }}
                    aria-label="Remove maintenance"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editing ? 'Edit service record' : 'Add service record'}
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="mnt-truck">Vehicle</label>
              <select
                id="mnt-truck"
                value={form.truckId}
                onChange={(e) => setForm((f) => ({ ...f, truckId: e.target.value }))}
                required
                disabled={!!editing}
              >
                <option value="" disabled>
                  Select truck
                </option>
                {(editing
                  ? trucks.filter((t) => t.id === form.truckId)
                  : trucksWithoutMaint.length
                    ? trucksWithoutMaint
                    : trucks
                ).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.regNumber} — {t.description}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="mnt-start">Start kilometres</label>
                <input
                  id="mnt-start"
                  type="number"
                  min="0"
                  value={form.startKilometers}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, startKilometers: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="mnt-current">Current kilometres</label>
                <input
                  id="mnt-current"
                  type="number"
                  min="0"
                  value={form.currentKilometers}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, currentKilometers: e.target.value }))
                  }
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="mnt-interval">Service interval (km)</label>
                <input
                  id="mnt-interval"
                  type="number"
                  min="1000"
                  step="500"
                  value={form.serviceIntervalKm}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, serviceIntervalKm: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="mnt-last">Last service (km)</label>
                <input
                  id="mnt-last"
                  type="number"
                  min="0"
                  value={form.lastServiceKm}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lastServiceKm: e.target.value }))
                  }
                  required
                />
              </div>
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
                {editing ? 'Save changes' : 'Add record'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {noteModalId && (
        <Modal title="Out-of-schedule note" onClose={() => setNoteModalId(null)}>
          <form className="form-grid" onSubmit={handleAddNote}>
            <div className="form-field">
              <label htmlFor="mnt-note">What broke or needs attention?</label>
              <textarea
                id="mnt-note"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g. Replaced broken side mirror after depot incident"
                required
              />
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setNoteModalId(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save note
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
