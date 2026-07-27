export type DriverStatusDb = 'active' | 'on_leave'

export type Database = {
  public: {
    Tables: {
      trucks: {
        Row: {
          id: string
          reg_number: string
          description: string
          driver_name: string
          driver_status: DriverStatusDb
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reg_number: string
          description: string
          driver_name: string
          driver_status?: DriverStatusDb
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reg_number?: string
          description?: string
          driver_name?: string
          driver_status?: DriverStatusDb
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      schedules: {
        Row: {
          id: string
          truck_id: string
          load_date: string
          origin: string
          destination: string
          estimated_hours: number
          completed: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          truck_id: string
          load_date: string
          origin: string
          destination: string
          estimated_hours: number
          completed?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          truck_id?: string
          load_date?: string
          origin?: string
          destination?: string
          estimated_hours?: number
          completed?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'schedules_truck_id_fkey'
            columns: ['truck_id']
            isOneToOne: false
            referencedRelation: 'trucks'
            referencedColumns: ['id']
          },
        ]
      }
      maintenance: {
        Row: {
          id: string
          truck_id: string
          start_kilometers: number
          current_kilometers: number
          service_interval_km: number
          last_service_km: number
          notes: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          truck_id: string
          start_kilometers: number
          current_kilometers: number
          service_interval_km: number
          last_service_km: number
          notes?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          truck_id?: string
          start_kilometers?: number
          current_kilometers?: number
          service_interval_km?: number
          last_service_km?: number
          notes?: string[]
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'maintenance_truck_id_fkey'
            columns: ['truck_id']
            isOneToOne: true
            referencedRelation: 'trucks'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      driver_status: DriverStatusDb
    }
    CompositeTypes: Record<string, never>
  }
}
