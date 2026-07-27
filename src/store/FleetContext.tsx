import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  DriverStatus,
  FleetState,
  MaintenanceRecord,
  ScheduleLoad,
  Truck,
} from '../types'
import { STORAGE_KEY, seedData } from './seed'

interface FleetContextValue {
  trucks: Truck[]
  schedules: ScheduleLoad[]
  maintenance: MaintenanceRecord[]
  addTruck: (truck: Omit<Truck, 'id'>) => void
  updateTruck: (id: string, patch: Partial<Omit<Truck, 'id'>>) => void
  removeTruck: (id: string) => void
  addSchedule: (load: Omit<ScheduleLoad, 'id'>) => void
  updateSchedule: (id: string, patch: Partial<Omit<ScheduleLoad, 'id'>>) => void
  removeSchedule: (id: string) => void
  toggleScheduleComplete: (id: string) => void
  addMaintenance: (record: Omit<MaintenanceRecord, 'id' | 'notes'> & { notes?: string[] }) => void
  updateMaintenance: (id: string, patch: Partial<Omit<MaintenanceRecord, 'id'>>) => void
  removeMaintenance: (id: string) => void
  addMaintenanceNote: (id: string, note: string) => void
  removeMaintenanceNote: (id: string, noteIndex: number) => void
  resetDemo: () => void
  getTruck: (id: string) => Truck | undefined
}

const FleetContext = createContext<FleetContextValue | null>(null)

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function loadState(): FleetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as FleetState
      if (parsed.trucks && parsed.schedules && parsed.maintenance) return parsed
    }
  } catch {
    /* ignore corrupt storage */
  }
  return structuredClone(seedData)
}

export function FleetProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FleetState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const getTruck = useCallback(
    (id: string) => state.trucks.find((t) => t.id === id),
    [state.trucks],
  )

  const addTruck = useCallback((truck: Omit<Truck, 'id'>) => {
    setState((s) => ({
      ...s,
      trucks: [...s.trucks, { ...truck, id: uid('truck') }],
    }))
  }, [])

  const updateTruck = useCallback((id: string, patch: Partial<Omit<Truck, 'id'>>) => {
    setState((s) => ({
      ...s,
      trucks: s.trucks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }))
  }, [])

  const removeTruck = useCallback((id: string) => {
    setState((s) => ({
      trucks: s.trucks.filter((t) => t.id !== id),
      schedules: s.schedules.filter((sch) => sch.truckId !== id),
      maintenance: s.maintenance.filter((m) => m.truckId !== id),
    }))
  }, [])

  const addSchedule = useCallback((load: Omit<ScheduleLoad, 'id'>) => {
    setState((s) => ({
      ...s,
      schedules: [...s.schedules, { ...load, id: uid('sch') }],
    }))
  }, [])

  const updateSchedule = useCallback(
    (id: string, patch: Partial<Omit<ScheduleLoad, 'id'>>) => {
      setState((s) => ({
        ...s,
        schedules: s.schedules.map((sch) => (sch.id === id ? { ...sch, ...patch } : sch)),
      }))
    },
    [],
  )

  const removeSchedule = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      schedules: s.schedules.filter((sch) => sch.id !== id),
    }))
  }, [])

  const toggleScheduleComplete = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      schedules: s.schedules.map((sch) =>
        sch.id === id ? { ...sch, completed: !sch.completed } : sch,
      ),
    }))
  }, [])

  const addMaintenance = useCallback(
    (record: Omit<MaintenanceRecord, 'id' | 'notes'> & { notes?: string[] }) => {
      setState((s) => ({
        ...s,
        maintenance: [
          ...s.maintenance,
          {
            ...record,
            notes: record.notes ?? [],
            id: uid('mnt'),
          },
        ],
      }))
    },
    [],
  )

  const updateMaintenance = useCallback(
    (id: string, patch: Partial<Omit<MaintenanceRecord, 'id'>>) => {
      setState((s) => ({
        ...s,
        maintenance: s.maintenance.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }))
    },
    [],
  )

  const removeMaintenance = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      maintenance: s.maintenance.filter((m) => m.id !== id),
    }))
  }, [])

  const addMaintenanceNote = useCallback((id: string, note: string) => {
    setState((s) => ({
      ...s,
      maintenance: s.maintenance.map((m) =>
        m.id === id ? { ...m, notes: [...m.notes, note] } : m,
      ),
    }))
  }, [])

  const removeMaintenanceNote = useCallback((id: string, noteIndex: number) => {
    setState((s) => ({
      ...s,
      maintenance: s.maintenance.map((m) =>
        m.id === id
          ? { ...m, notes: m.notes.filter((_, i) => i !== noteIndex) }
          : m,
      ),
    }))
  }, [])

  const resetDemo = useCallback(() => {
    setState(structuredClone(seedData))
  }, [])

  const value = useMemo<FleetContextValue>(
    () => ({
      trucks: state.trucks,
      schedules: state.schedules,
      maintenance: state.maintenance,
      addTruck,
      updateTruck,
      removeTruck,
      addSchedule,
      updateSchedule,
      removeSchedule,
      toggleScheduleComplete,
      addMaintenance,
      updateMaintenance,
      removeMaintenance,
      addMaintenanceNote,
      removeMaintenanceNote,
      resetDemo,
      getTruck,
    }),
    [
      state,
      addTruck,
      updateTruck,
      removeTruck,
      addSchedule,
      updateSchedule,
      removeSchedule,
      toggleScheduleComplete,
      addMaintenance,
      updateMaintenance,
      removeMaintenance,
      addMaintenanceNote,
      removeMaintenanceNote,
      resetDemo,
      getTruck,
    ],
  )

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>
}

export function useFleet() {
  const ctx = useContext(FleetContext)
  if (!ctx) throw new Error('useFleet must be used within FleetProvider')
  return ctx
}

export type { DriverStatus }
