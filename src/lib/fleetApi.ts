import { addDays, format } from 'date-fns'
import type { FleetState, MaintenanceRecord, ScheduleLoad, Truck } from '../types'
import {
  maintenanceToInsert,
  maintenanceToUpdate,
  mapMaintenance,
  mapSchedule,
  mapTruck,
  scheduleToInsert,
  scheduleToUpdate,
  truckToInsert,
  truckToUpdate,
} from './mappers'
import { requireSupabase } from './supabase'

export async function fetchFleet(): Promise<FleetState> {
  const client = requireSupabase()
  const [trucksRes, schedulesRes, maintenanceRes] = await Promise.all([
    client.from('trucks').select('*').order('reg_number'),
    client.from('schedules').select('*').order('load_date'),
    client.from('maintenance').select('*'),
  ])

  if (trucksRes.error) throw trucksRes.error
  if (schedulesRes.error) throw schedulesRes.error
  if (maintenanceRes.error) throw maintenanceRes.error

  return {
    trucks: (trucksRes.data ?? []).map(mapTruck),
    schedules: (schedulesRes.data ?? []).map(mapSchedule),
    maintenance: (maintenanceRes.data ?? []).map(mapMaintenance),
  }
}

export async function createTruck(truck: Omit<Truck, 'id'>): Promise<Truck> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('trucks')
    .insert(truckToInsert(truck))
    .select('*')
    .single()
  if (error) throw error
  return mapTruck(data)
}

export async function patchTruck(
  id: string,
  patch: Partial<Omit<Truck, 'id'>>,
): Promise<Truck> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('trucks')
    .update(truckToUpdate(patch))
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return mapTruck(data)
}

export async function deleteTruck(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('trucks').delete().eq('id', id)
  if (error) throw error
}

export async function createSchedule(load: Omit<ScheduleLoad, 'id'>): Promise<ScheduleLoad> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('schedules')
    .insert(scheduleToInsert(load))
    .select('*')
    .single()
  if (error) throw error
  return mapSchedule(data)
}

export async function patchSchedule(
  id: string,
  patch: Partial<Omit<ScheduleLoad, 'id'>>,
): Promise<ScheduleLoad> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('schedules')
    .update(scheduleToUpdate(patch))
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return mapSchedule(data)
}

export async function deleteSchedule(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('schedules').delete().eq('id', id)
  if (error) throw error
}

export async function createMaintenance(
  record: Omit<MaintenanceRecord, 'id' | 'notes'> & { notes?: string[] },
): Promise<MaintenanceRecord> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('maintenance')
    .insert(maintenanceToInsert(record))
    .select('*')
    .single()
  if (error) throw error
  return mapMaintenance(data)
}

export async function patchMaintenance(
  id: string,
  patch: Partial<Omit<MaintenanceRecord, 'id'>>,
): Promise<MaintenanceRecord> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('maintenance')
    .update(maintenanceToUpdate(patch))
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return mapMaintenance(data)
}

export async function deleteMaintenance(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('maintenance').delete().eq('id', id)
  if (error) throw error
}

function demoSeedPayload() {
  const d = (offset: number) => format(addDays(new Date(), offset), 'yyyy-MM-dd')
  return {
    trucks: [
      {
        reg_number: 'CA 458-912',
        description: 'Volvo FH16 — 6x4 Flatbed',
        driver_name: 'Johan van der Berg',
        driver_status: 'active' as const,
      },
      {
        reg_number: 'GP 203-771',
        description: 'Scania R500 — Curtainsider',
        driver_name: 'Thabo Molefe',
        driver_status: 'active' as const,
      },
      {
        reg_number: 'NW 881-334',
        description: 'Mercedes Actros — Refrigerated',
        driver_name: 'Pieter Botha',
        driver_status: 'on_leave' as const,
      },
      {
        reg_number: 'FS 112-560',
        description: 'MAN TGX — Tipper',
        driver_name: 'Sipho Dlamini',
        driver_status: 'active' as const,
      },
    ],
    schedulesFor: (ids: string[]) => [
      {
        truck_id: ids[0],
        load_date: d(0),
        origin: 'Cape Town Depot',
        destination: 'Paarl Warehouse',
        estimated_hours: 2.5,
        completed: true,
      },
      {
        truck_id: ids[0],
        load_date: d(0),
        origin: 'Paarl Warehouse',
        destination: 'Stellenbosch Mill',
        estimated_hours: 1.5,
        completed: false,
      },
      {
        truck_id: ids[1],
        load_date: d(0),
        origin: 'Johannesburg Hub',
        destination: 'Pretoria Distribution',
        estimated_hours: 1.0,
        completed: false,
      },
      {
        truck_id: ids[1],
        load_date: d(1),
        origin: 'Pretoria Distribution',
        destination: 'Polokwane Depot',
        estimated_hours: 4.0,
        completed: false,
      },
      {
        truck_id: ids[3],
        load_date: d(1),
        origin: 'Bloemfontein Yard',
        destination: 'Kimberley Quarry',
        estimated_hours: 3.5,
        completed: false,
      },
      {
        truck_id: ids[0],
        load_date: d(2),
        origin: 'Cape Town Depot',
        destination: 'George Terminal',
        estimated_hours: 5.0,
        completed: false,
      },
      {
        truck_id: ids[3],
        load_date: d(3),
        origin: 'Kimberley Quarry',
        destination: 'Bloemfontein Yard',
        estimated_hours: 3.0,
        completed: false,
      },
      {
        truck_id: ids[1],
        load_date: d(4),
        origin: 'Johannesburg Hub',
        destination: 'Durban Port',
        estimated_hours: 8.0,
        completed: false,
        notes: 'Overnight run — rest stop planned',
      },
    ],
    maintenanceFor: (ids: string[]) => [
      {
        truck_id: ids[0],
        start_kilometers: 142000,
        current_kilometers: 148350,
        service_interval_km: 15000,
        last_service_km: 142000,
        notes: ['Replaced left-side mirror after depot scrape (out of schedule)'],
      },
      {
        truck_id: ids[1],
        start_kilometers: 89000,
        current_kilometers: 97500,
        service_interval_km: 10000,
        last_service_km: 89000,
        notes: [] as string[],
      },
      {
        truck_id: ids[2],
        start_kilometers: 210000,
        current_kilometers: 221800,
        service_interval_km: 15000,
        last_service_km: 210000,
        notes: ['Fridge unit compressor noisy — inspect before next cold run'],
      },
      {
        truck_id: ids[3],
        start_kilometers: 56000,
        current_kilometers: 62800,
        service_interval_km: 10000,
        last_service_km: 56000,
        notes: [] as string[],
      },
    ],
  }
}

/** Wipe fleet tables and reload sample data (demo reset). */
export async function resetFleetToDemo(): Promise<FleetState> {
  const client = requireSupabase()
  const seed = demoSeedPayload()

  // Delete schedules/maintenance first is unnecessary with cascade from trucks,
  // but clearing schedules/maintenance alone if trucks empty is fine.
  const { error: delSched } = await client.from('schedules').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  if (delSched) throw delSched
  const { error: delMaint } = await client.from('maintenance').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  if (delMaint) throw delMaint
  const { error: delTrucks } = await client.from('trucks').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  if (delTrucks) throw delTrucks

  const { data: trucks, error: truckErr } = await client
    .from('trucks')
    .insert(seed.trucks)
    .select('*')
  if (truckErr) throw truckErr

  const ordered = seed.trucks.map(
    (t) => trucks!.find((row) => row.reg_number === t.reg_number)!,
  )
  const ids = ordered.map((t) => t.id)

  const { error: schErr } = await client.from('schedules').insert(seed.schedulesFor(ids))
  if (schErr) throw schErr

  const { error: mntErr } = await client.from('maintenance').insert(seed.maintenanceFor(ids))
  if (mntErr) throw mntErr

  return fetchFleet()
}
