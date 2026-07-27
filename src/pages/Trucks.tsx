import { useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, User } from 'lucide-react'
import { Modal } from '../components/Modal'
import { useFleet } from '../store/FleetContext'
import type { DriverStatus, Truck } from '../types'

type FormState = {
  regNumber: string
  description: string
  driverName: string
  driverStatus: DriverStatus
}

const emptyForm = (): FormState => ({
  regNumber: '',
  description: '',
  driverName: '',
  driverStatus: 'active',
})

export function Trucks() {
  const { trucks, addTruck, updateTruck, removeTruck, schedules, maintenance } =
    useFleet()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Truck | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  function openCreate() {
    setEditing(null)
    setForm(emptyForm())
    setModalOpen(true)
  }

  function openEdit(truck: Truck) {
    setEditing(truck)
    setForm({
      regNumber: truck.regNumber,
      description: truck.description,
      driverName: truck.driverName,
      driverStatus: truck.driverStatus,
    })
    setModalOpen(true)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.regNumber.trim() || !form.description.trim() || !form.driverName.trim()) {
      return
    }
    const payload = {
      regNumber: form.regNumber.trim().toUpperCase(),
      description: form.description.trim(),
      driverName: form.driverName.trim(),
      driverStatus: form.driverStatus,
    }
    if (editing) {
      updateTruck(editing.id, payload)
    } else {
      addTruck(payload)
    }
    setModalOpen(false)
  }

  function handleRemove(truck: Truck) {
    const loadCount = schedules.filter((s) => s.truckId === truck.id).length
    const hasMaint = maintenance.some((m) => m.truckId === truck.id)
    const extra =
      loadCount || hasMaint
        ? ` This also removes ${loadCount} schedule entr${loadCount === 1 ? 'y' : 'ies'}${
            hasMaint ? ' and its maintenance record' : ''
          }.`
        : ''
    if (confirm(`Remove ${truck.regNumber}?${extra}`)) {
      removeTruck(truck.id)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Trucks</h1>
          <p>
            Register vehicles with description, assigned driver, and leave /
            active status.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Add truck
        </button>
      </div>

      {trucks.length === 0 ? (
        <div className="empty-state">
          <strong>No trucks yet</strong>
          Add your first vehicle to start scheduling loads.
        </div>
      ) : (
        <div className="list-stack">
          {trucks.map((truck) => {
            const openLoads = schedules.filter(
              (s) => s.truckId === truck.id && !s.completed,
            ).length
            return (
              <article key={truck.id} className="item-row">
                <div>
                  <div className="item-row-head">
                    <div className="item-title">{truck.regNumber}</div>
                    <span
                      className={`badge ${
                        truck.driverStatus === 'active'
                          ? 'badge-active'
                          : 'badge-leave'
                      }`}
                    >
                      {truck.driverStatus === 'active' ? 'Active' : 'On leave'}
                    </span>
                  </div>
                  <div className="item-meta" style={{ marginTop: '0.4rem' }}>
                    {truck.description}
                  </div>
                  <div
                    className="item-meta"
                    style={{
                      marginTop: '0.35rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <User size={14} />
                    {truck.driverName}
                    {openLoads > 0 ? ` · ${openLoads} open load${openLoads === 1 ? '' : 's'}` : ''}
                  </div>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      updateTruck(truck.id, {
                        driverStatus:
                          truck.driverStatus === 'active' ? 'on_leave' : 'active',
                      })
                    }
                  >
                    {truck.driverStatus === 'active' ? 'Set on leave' : 'Set active'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => openEdit(truck)}
                    aria-label="Edit truck"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => handleRemove(truck)}
                    aria-label="Remove truck"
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
          title={editing ? 'Edit truck' : 'Add truck'}
          onClose={() => setModalOpen(false)}
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="trk-reg">Registration number</label>
              <input
                id="trk-reg"
                value={form.regNumber}
                onChange={(e) => setForm((f) => ({ ...f, regNumber: e.target.value }))}
                placeholder="e.g. CA 458-912"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="trk-desc">Vehicle description</label>
              <input
                id="trk-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Make, model, body type"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="trk-driver">Driver</label>
              <input
                id="trk-driver"
                value={form.driverName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, driverName: e.target.value }))
                }
                placeholder="Driver full name"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="trk-status">Driver status</label>
              <select
                id="trk-status"
                value={form.driverStatus}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    driverStatus: e.target.value as DriverStatus,
                  }))
                }
              >
                <option value="active">Active</option>
                <option value="on_leave">On leave</option>
              </select>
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
                {editing ? 'Save changes' : 'Add truck'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
