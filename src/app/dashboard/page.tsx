'use client'

import { useState } from 'react'
import { useDrivers } from '@/lib/hooks/use-drivers'
import { DriverForm } from '@/components/drivers/driver-form'
import { DriversTable } from '@/components/drivers/drivers-table'
import { DriverStats } from '@/components/drivers/driver-stats'
import type { Driver, DriverSearchFilters } from '@/types/driver.types'
import type { DriverFormValues } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Search, Filter } from 'lucide-react'

export default function DriversPage() {
  const [filters, setFilters] = useState<DriverSearchFilters>({
    search: '',
    vehicle_type: 'all',
    status: 'all'
  })
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const { drivers, loading, addDriver, updateDriver, setDriverStatus, deleteDriver } = useDrivers(filters)

  const handleAddDriver = async (data: DriverFormValues) => {
    setIsSubmitting(true)
    try {
      await addDriver(data)
      setShowAddForm(false)
      setRefreshTrigger(prev => prev + 1)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditDriver = async (data: DriverFormValues) => {
    if (!editingDriver) return

    setIsSubmitting(true)
    try {
      await updateDriver(editingDriver.id, data)
      setEditingDriver(null)
      setRefreshTrigger(prev => prev + 1)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteDriver = async (id: string) => {
    await deleteDriver(id)
    setRefreshTrigger(prev => prev + 1)
  }

  const handleStatusChange = async (id: string, status: 'active' | 'inactive') => {
    await setDriverStatus(id, status)
    setRefreshTrigger(prev => prev + 1)
  }

  const handleFilterChange = (key: keyof DriverSearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold">Driver Management</h1>
        <p className="text-muted-foreground">
          Manage driver profiles and track their information
        </p>
      </div>

      {/* Stats Cards */}
      <DriverStats refreshTrigger={refreshTrigger} />

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Filters & Actions</span>
            </div>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Driver
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by name or ID..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={filters.vehicle_type || 'all'}
              onValueChange={(value) => handleFilterChange('vehicle_type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Vehicle Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vehicles</SelectItem>
                <SelectItem value="motorcycle">Motorcycle</SelectItem>
                <SelectItem value="car">Car</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.status || 'all'}
              onValueChange={(value) => handleFilterChange('status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Drivers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Drivers List</CardTitle>
        </CardHeader>
        <CardContent>
          <DriversTable
            drivers={drivers}
            onEdit={setEditingDriver}
            onDelete={handleDeleteDriver}
            onStatusChange={handleStatusChange}
            isLoading={loading}
          />
        </CardContent>
      </Card>

      {/* Add Driver Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Driver</DialogTitle>
          </DialogHeader>
          <DriverForm
            onSubmit={handleAddDriver}
            isLoading={isSubmitting}
            onCancel={() => setShowAddForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Driver Dialog */}
      <Dialog open={!!editingDriver} onOpenChange={() => setEditingDriver(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Driver</DialogTitle>
          </DialogHeader>
          {editingDriver && (
            <DriverForm
              driver={editingDriver}
              onSubmit={handleEditDriver}
              isLoading={isSubmitting}
              onCancel={() => setEditingDriver(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}