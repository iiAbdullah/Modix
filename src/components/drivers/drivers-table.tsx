'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import type { Driver } from '@/types/driver.types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { MoreHorizontal, Edit, Trash2, User, Car, Bike } from 'lucide-react'

interface DriversTableProps {
  drivers: Driver[]
  onEdit: (driver: Driver) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: 'active' | 'inactive') => void
  isLoading?: boolean
}

export function DriversTable({
  drivers,
  onEdit,
  onDelete,
  onStatusChange,
  isLoading = false
}: DriversTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null)

  const handleDeleteClick = (driver: Driver) => {
    setDriverToDelete(driver)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (driverToDelete) {
      onDelete(driverToDelete.id)
      setDeleteDialogOpen(false)
      setDriverToDelete(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-muted-foreground">Loading drivers...</p>
      </div>
    )
  }

  if (drivers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 space-y-2">
        <User className="h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">No drivers found</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>ID Number</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead className="w-[70px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {drivers.map((driver) => (
              <TableRow key={driver.id}>
                <TableCell className="font-medium">{driver.full_name}</TableCell>
                <TableCell>{driver.id_number}</TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {driver.vehicle_type === 'motorcycle' ? (
                      <Bike className="h-4 w-4" />
                    ) : (
                      <Car className="h-4 w-4" />
                    )}
                    <span className="capitalize">{driver.vehicle_type}</span>
                  </div>
                </TableCell>
                <TableCell>{driver.mobile || '-'}</TableCell>
                <TableCell>
                  <Badge
                    variant={driver.status === 'active' ? 'default' : 'secondary'}
                    className="cursor-pointer"
                    onClick={() =>
                      onStatusChange(
                        driver.id,
                        driver.status === 'active' ? 'inactive' : 'active'
                      )
                    }
                  >
                    {driver.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {driver.start_date
                    ? format(new Date(driver.start_date), 'PP')
                    : '-'}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => onEdit(driver)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer text-red-600"
                        onClick={() => handleDeleteClick(driver)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Driver</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {driverToDelete?.full_name}? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}