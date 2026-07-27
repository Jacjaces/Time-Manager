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
import * as api from '../lib/fleetApi'
import { useAuth } from './AuthContext'

interface FleetContextValue {
  trucks: Truck[]
  schedules: ScheduleLoad[]
  maintenance: MaintenanceRecord[]
  loading: boolean
  error: string | null
  refreshing: boolean
  refresh: () => Promise<void>
  addTruck: (truck: Omit<Truck, 'id'>) => Promise<void>
  updateTruck: (id: string, patch: Partial<Omit<Truck, 'id'>>) => Promise<void>
  removeTruck: (id: string) => Promise<void>
  addSchedule: (load: Omit<ScheduleLoad, 'id'>) => Promise<void>
  updateSchedule: (id: string, patch: Partial<Omit<ScheduleLoad, 'id'>>) => Promise<void>
  removeSchedule: (id: string) => Promise<void>
  toggleScheduleComplete: (id: string) => Promise<void>
  addMaintenance: (
    record: Omit<MaintenanceRecord, 'id' | 'notes'> & { notes?: string[] },
  ) => Promise<void>
  updateMaintenance: (
    id: string,
    patch: Partial<Omit<MaintenanceRecord, 'id'>>,
  ) => Promise<void>
  removeMaintenance: (id: string) => Promise<void>
  addMaintenanceNote: (id: string, note: string) => Promise<void>
  removeMaintenanceNote: (id: string, noteIndex: number) => Promise<void>
  resetDemo: () => Promise<void>
  getTruck: (id: string) => Truck | undefined
}

const empty: FleetState = { trucks: [], schedules: [], maintenance: [] }

const FleetContext = createContext<FleetContextValue | null>(null)

function errMessage(err: unknown) {
  if (err instanceof Error) return err.message
  if (typeof err === 'object' && err && 'message' in err) {
    const message = String((err as { message: unknown }).message)
    const code =
      'code' in err ? String((err as { code: unknown }).code) : ''
    if (code === 'PGRST205' || message.includes("Could not find the table")) {
      return 'Database tables are missing. In Supabase SQL Editor, run supabase/migrations/20260727120000_init.sql then refresh.'
    }
    return message
  }
  return 'Something went wrong'
}

export function FleetProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const [state, setState] = useState<FleetState>(empty)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!session) {
      setState(empty)
      setLoading(false)
      return
    }
    setRefreshing(true)
    setError(null)
    try {
      const next = await api.fetchFleet()
      setState(next)
    } catch (err) {
      setError(errMessage(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [session])

  useEffect(() => {
    setLoading(true)
    void refresh()
  }, [refresh])

  const run = useCallback(async (action: () => Promise<void>) => {
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(errMessage(err))
    }
  }, [])

  const getTruck = useCallback(
    (id: string) => state.trucks.find((t) => t.id === id),
    [state.trucks],
  )

  const addTruck = useCallback(
    async (truck: Omit<Truck, 'id'>) => {
      await run(async () => {
        const created = await api.createTruck(truck)
        setState((s) => ({ ...s, trucks: [...s.trucks, created] }))
      })
    },
    [run],
  )

  const updateTruck = useCallback(
    async (id: string, patch: Partial<Omit<Truck, 'id'>>) => {
      await run(async () => {
        const updated = await api.patchTruck(id, patch)
        setState((s) => ({
          ...s,
          trucks: s.trucks.map((t) => (t.id === id ? updated : t)),
        }))
      })
    },
    [run],
  )

  const removeTruck = useCallback(
    async (id: string) => {
      await run(async () => {
        await api.deleteTruck(id)
        setState((s) => ({
          trucks: s.trucks.filter((t) => t.id !== id),
          schedules: s.schedules.filter((sch) => sch.truckId !== id),
          maintenance: s.maintenance.filter((m) => m.truckId !== id),
        }))
      })
    },
    [run],
  )

  const addSchedule = useCallback(
    async (load: Omit<ScheduleLoad, 'id'>) => {
      await run(async () => {
        const created = await api.createSchedule(load)
        setState((s) => ({ ...s, schedules: [...s.schedules, created] }))
      })
    },
    [run],
  )

  const updateSchedule = useCallback(
    async (id: string, patch: Partial<Omit<ScheduleLoad, 'id'>>) => {
      await run(async () => {
        const updated = await api.patchSchedule(id, patch)
        setState((s) => ({
          ...s,
          schedules: s.schedules.map((sch) => (sch.id === id ? updated : sch)),
        }))
      })
    },
    [run],
  )

  const removeSchedule = useCallback(
    async (id: string) => {
      await run(async () => {
        await api.deleteSchedule(id)
        setState((s) => ({
          ...s,
          schedules: s.schedules.filter((sch) => sch.id !== id),
        }))
      })
    },
    [run],
  )

  const toggleScheduleComplete = useCallback(
    async (id: string) => {
      const current = state.schedules.find((s) => s.id === id)
      if (!current) return
      await updateSchedule(id, { completed: !current.completed })
    },
    [state.schedules, updateSchedule],
  )

  const addMaintenance = useCallback(
    async (record: Omit<MaintenanceRecord, 'id' | 'notes'> & { notes?: string[] }) => {
      await run(async () => {
        const created = await api.createMaintenance(record)
        setState((s) => ({ ...s, maintenance: [...s.maintenance, created] }))
      })
    },
    [run],
  )

  const updateMaintenance = useCallback(
    async (id: string, patch: Partial<Omit<MaintenanceRecord, 'id'>>) => {
      await run(async () => {
        const updated = await api.patchMaintenance(id, patch)
        setState((s) => ({
          ...s,
          maintenance: s.maintenance.map((m) => (m.id === id ? updated : m)),
        }))
      })
    },
    [run],
  )

  const removeMaintenance = useCallback(
    async (id: string) => {
      await run(async () => {
        await api.deleteMaintenance(id)
        setState((s) => ({
          ...s,
          maintenance: s.maintenance.filter((m) => m.id !== id),
        }))
      })
    },
    [run],
  )

  const addMaintenanceNote = useCallback(
    async (id: string, note: string) => {
      const current = state.maintenance.find((m) => m.id === id)
      if (!current) return
      await updateMaintenance(id, { notes: [...current.notes, note] })
    },
    [state.maintenance, updateMaintenance],
  )

  const removeMaintenanceNote = useCallback(
    async (id: string, noteIndex: number) => {
      const current = state.maintenance.find((m) => m.id === id)
      if (!current) return
      await updateMaintenance(id, {
        notes: current.notes.filter((_, i) => i !== noteIndex),
      })
    },
    [state.maintenance, updateMaintenance],
  )

  const resetDemo = useCallback(async () => {
    await run(async () => {
      const next = await api.resetFleetToDemo()
      setState(next)
    })
  }, [run])

  const value = useMemo<FleetContextValue>(
    () => ({
      trucks: state.trucks,
      schedules: state.schedules,
      maintenance: state.maintenance,
      loading,
      error,
      refreshing,
      refresh,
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
      loading,
      error,
      refreshing,
      refresh,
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
