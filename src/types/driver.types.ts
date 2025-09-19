import { Database } from './database.types'

// Base driver types from Supabase
export type Driver = Database['public']['Tables']['drivers']['Row']
export type DriverInsert = Database['public']['Tables']['drivers']['Insert']
export type DriverUpdate = Database['public']['Tables']['drivers']['Update']

// Enhanced types for the application
export interface DriverFormData {
  full_name: string
  id_number: string
  vehicle_type: 'motorcycle' | 'car'
  email?: string
  mobile?: string
  bank_account?: string
  start_date?: string
  status?: 'active' | 'inactive'
  keeta_driver_id?: string
}

export interface DriverSearchFilters {
  search?: string
  vehicle_type?: 'motorcycle' | 'car' | 'all'
  status?: 'active' | 'inactive' | 'all'
}

export interface DriverStats {
  total: number
  active: number
  inactive: number
  motorcycles: number
  cars: number
}