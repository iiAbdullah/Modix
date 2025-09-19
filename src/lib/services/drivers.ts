import { supabase } from '@/lib/supabase/client'
import type { Driver, DriverInsert, DriverUpdate, DriverSearchFilters } from '@/types/driver.types'

export class DriversService {
  // Add a new driver
  static async addDriver(driverData: DriverInsert): Promise<Driver> {
    const { data, error } = await supabase
      .from('drivers')
      .insert(driverData)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to add driver: ${error.message}`)
    }

    return data
  }

  // Get all drivers with optional filtering
  static async getDrivers(filters?: DriverSearchFilters): Promise<Driver[]> {
    let query = supabase
      .from('drivers')
      .select('*')
      .order('full_name')

    // Apply filters
    if (filters?.search) {
      query = query.or(`full_name.ilike.%${filters.search}%,id_number.ilike.%${filters.search}%`)
    }

    if (filters?.vehicle_type && filters.vehicle_type !== 'all') {
      query = query.eq('vehicle_type', filters.vehicle_type)
    }

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch drivers: ${error.message}`)
    }

    return data || []
  }

  // Get a single driver by ID
  static async getDriverById(id: string): Promise<Driver | null> {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Driver not found
      }
      throw new Error(`Failed to fetch driver: ${error.message}`)
    }

    return data
  }

  // Update driver information
  static async updateDriver(id: string, updates: DriverUpdate): Promise<Driver> {
    const { data, error } = await supabase
      .from('drivers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update driver: ${error.message}`)
    }

    return data
  }

  // Set driver status (Active/Inactive)
  static async setDriverStatus(id: string, status: 'active' | 'inactive'): Promise<Driver> {
    return this.updateDriver(id, { status })
  }

  // Delete a driver
  static async deleteDriver(id: string): Promise<void> {
    const { error } = await supabase
      .from('drivers')
      .delete()
      .eq('id', id)

    if (error) {
      throw new Error(`Failed to delete driver: ${error.message}`)
    }
  }

  // Get driver statistics
  static async getDriverStats() {
    const { data, error } = await supabase
      .from('drivers')
      .select('status, vehicle_type')

    if (error) {
      throw new Error(`Failed to fetch driver stats: ${error.message}`)
    }

    const stats = {
      total: data.length,
      active: data.filter(d => d.status === 'active').length,
      inactive: data.filter(d => d.status === 'inactive').length,
      motorcycles: data.filter(d => d.vehicle_type === 'motorcycle').length,
      cars: data.filter(d => d.vehicle_type === 'car').length
    }

    return stats
  }

  // Search drivers by ID number (for uniqueness check)
  static async findDriverByIdNumber(idNumber: string): Promise<Driver | null> {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('id_number', idNumber)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to search driver: ${error.message}`)
    }

    return data || null
  }
}