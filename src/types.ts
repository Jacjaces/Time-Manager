export type DriverStatus = 'active' | 'on_leave'

export interface Truck {
  id: string
  regNumber: string
  description: string
  driverName: string
  driverStatus: DriverStatus
}

export interface ScheduleLoad {
  id: string
  truckId: string
  date: string // YYYY-MM-DD
  origin: string
  destination: string
  estimatedHours: number
  completed: boolean
  notes?: string
}

export interface MaintenanceRecord {
  id: string
  truckId: string
  startKilometers: number
  currentKilometers: number
  serviceIntervalKm: number
  lastServiceKm: number
  notes: string[]
}

export interface FleetState {
  trucks: Truck[]
  schedules: ScheduleLoad[]
  maintenance: MaintenanceRecord[]
}
