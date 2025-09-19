'use client'

import { useState, useEffect } from 'react'
import { DriversService } from '@/lib/services/drivers'
import type { Driver, DriverInsert, DriverUpdate, DriverSearchFilters } from '@/types/driver.types'
import { toast } from 'sonner'

export function useDrivers(filters?: DriverSearchFilters) {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDrivers = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await DriversService.getDrivers(filters)
      setDrivers(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch drivers'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const addDriver = async (driverData: DriverInsert) => {
    try {
      const newDriver = await DriversService.addDriver(driverData)
      setDrivers(prev => [...prev, newDriver])
      toast.success('Driver added successfully')
      return newDriver
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add driver'
      toast.error(errorMessage)
      throw err
    }
  }

  const updateDriver = async (id: string, updates: DriverUpdate) => {
    try {
      const updatedDriver = await DriversService.updateDriver(id, updates)
      setDrivers(prev => prev.map(driver =>
        driver.id === id ? updatedDriver : driver
      ))
      toast.success('Driver updated successfully')
      return updatedDriver
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update driver'
      toast.error(errorMessage)
      throw err
    }
  }

  const setDriverStatus = async (id: string, status: 'active' | 'inactive') => {
    try {
      const updatedDriver = await DriversService.setDriverStatus(id, status)
      setDrivers(prev => prev.map(driver =>
        driver.id === id ? updatedDriver : driver
      ))
      toast.success(`Driver status updated to ${status}`)
      return updatedDriver
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update driver status'
      toast.error(errorMessage)
      throw err
    }
  }

  const deleteDriver = async (id: string) => {
    try {
      await DriversService.deleteDriver(id)
      setDrivers(prev => prev.filter(driver => driver.id !== id))
      toast.success('Driver deleted successfully')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete driver'
      toast.error(errorMessage)
      throw err
    }
  }

  useEffect(() => {
    fetchDrivers()
  }, [JSON.stringify(filters)])

  return {
    drivers,
    loading,
    error,
    addDriver,
    updateDriver,
    setDriverStatus,
    deleteDriver,
    refetch: fetchDrivers
  }
}