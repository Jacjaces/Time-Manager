import type { MaintenanceRecord, ScheduleLoad, Truck } from '../types'
import type { Database } from './database.types'

type TruckRow = Database['public']['Tables']['trucks']['Row']
type ScheduleRow = Database['public']['Tables']['schedules']['Row']
type MaintenanceRow = Database['public']['Tables']['maintenance']['Row']

export function mapTruck(row: TruckRow): Truck {
  return {
    id: row.id,
    regNumber: row.reg_number,
    description: row.description,
    driverName: row.driver_name,
    driverStatus: row.driver_status,
  }
}

export function mapSchedule(row: ScheduleRow): ScheduleLoad {
  return {
    id: row.id,
    truckId: row.truck_id,
    date: row.load_date,
    origin: row.origin,
    destination: row.destination,
    estimatedHours: Number(row.estimated_hours),
    completed: row.completed,
    notes: row.notes ?? undefined,
  }
}

export function mapMaintenance(row: MaintenanceRow): MaintenanceRecord {
  const notes = Array.isArray(row.notes) ? row.notes.map(String) : []
  return {
    id: row.id,
    truckId: row.truck_id,
    startKilometers: row.start_kilometers,
    currentKilometers: row.current_kilometers,
    serviceIntervalKm: row.service_interval_km,
    lastServiceKm: row.last_service_km,
    notes,
  }
}

export function truckToInsert(truck: Omit<Truck, 'id'>) {
  return {
    reg_number: truck.regNumber,
    description: truck.description,
    driver_name: truck.driverName,
    driver_status: truck.driverStatus,
  }
}

export function truckToUpdate(patch: Partial<Omit<Truck, 'id'>>) {
  const out: Database['public']['Tables']['trucks']['Update'] = {}
  if (patch.regNumber !== undefined) out.reg_number = patch.regNumber
  if (patch.description !== undefined) out.description = patch.description
  if (patch.driverName !== undefined) out.driver_name = patch.driverName
  if (patch.driverStatus !== undefined) out.driver_status = patch.driverStatus
  return out
}

export function scheduleToInsert(load: Omit<ScheduleLoad, 'id'>) {
  return {
    truck_id: load.truckId,
    load_date: load.date,
    origin: load.origin,
    destination: load.destination,
    estimated_hours: load.estimatedHours,
    completed: load.completed,
    notes: load.notes ?? null,
  }
}

export function scheduleToUpdate(patch: Partial<Omit<ScheduleLoad, 'id'>>) {
  const out: Database['public']['Tables']['schedules']['Update'] = {}
  if (patch.truckId !== undefined) out.truck_id = patch.truckId
  if (patch.date !== undefined) out.load_date = patch.date
  if (patch.origin !== undefined) out.origin = patch.origin
  if (patch.destination !== undefined) out.destination = patch.destination
  if (patch.estimatedHours !== undefined) out.estimated_hours = patch.estimatedHours
  if (patch.completed !== undefined) out.completed = patch.completed
  if (patch.notes !== undefined) out.notes = patch.notes ?? null
  return out
}

export function maintenanceToInsert(
  record: Omit<MaintenanceRecord, 'id' | 'notes'> & { notes?: string[] },
) {
  return {
    truck_id: record.truckId,
    start_kilometers: record.startKilometers,
    current_kilometers: record.currentKilometers,
    service_interval_km: record.serviceIntervalKm,
    last_service_km: record.lastServiceKm,
    notes: record.notes ?? [],
  }
}

export function maintenanceToUpdate(patch: Partial<Omit<MaintenanceRecord, 'id'>>) {
  const out: Database['public']['Tables']['maintenance']['Update'] = {}
  if (patch.truckId !== undefined) out.truck_id = patch.truckId
  if (patch.startKilometers !== undefined) out.start_kilometers = patch.startKilometers
  if (patch.currentKilometers !== undefined) out.current_kilometers = patch.currentKilometers
  if (patch.serviceIntervalKm !== undefined) out.service_interval_km = patch.serviceIntervalKm
  if (patch.lastServiceKm !== undefined) out.last_service_km = patch.lastServiceKm
  if (patch.notes !== undefined) out.notes = patch.notes
  return out
}
