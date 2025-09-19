'use client'

import { useEffect, useState } from 'react'
import { DriversService } from '@/lib/services/drivers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, UserCheck, UserX, Car, Bike } from 'lucide-react'

interface DriverStatsProps {
  refreshTrigger?: number
}

export function DriverStats({ refreshTrigger }: DriverStatsProps) {
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    motorcycles: 0,
    cars: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const data = await DriversService.getDriverStats()
        setStats(data)
      } catch (error) {
        console.error('Failed to fetch driver stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [refreshTrigger])

  const statCards = [
    {
      title: 'Total Drivers',
      value: stats.total,
      icon: Users,
      description: 'All registered drivers'
    },
    {
      title: 'Active Drivers',
      value: stats.active,
      icon: UserCheck,
      description: 'Currently active drivers'
    },
    {
      title: 'Inactive Drivers',
      value: stats.inactive,
      icon: UserX,
      description: 'Currently inactive drivers'
    },
    {
      title: 'Motorcycle Drivers',
      value: stats.motorcycles,
      icon: Bike,
      description: 'Drivers with motorcycles'
    },
    {
      title: 'Car Drivers',
      value: stats.cars,
      icon: Car,
      description: 'Drivers with cars'
    }
  ]

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Loading...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">Loading...</p>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {statCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}