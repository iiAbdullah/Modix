'use client'

import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import { DriversService } from '@/lib/services/drivers'
import { ExpensesService } from '@/lib/services/expenses'
import { DriverExpenseCard } from '@/components/expenses/driver-expense-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import type { Driver } from '@/types/driver.types'
import type { DriverExpenseSummary, ExpenseStats } from '@/types/expense.types'
import { Search, TrendingUp, AlertTriangle, DollarSign, Users, Calendar } from 'lucide-react'

export default function ExpensesPage() {
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [driverSummaries, setDriverSummaries] = useState<Record<string, DriverExpenseSummary>>({})
  const [expenseStats, setExpenseStats] = useState<ExpenseStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('active')
  const [limitFilter, setLimitFilter] = useState<'all' | 'over_limit' | 'near_limit'>('all')
  const [datePreset, setDatePreset] = useState<'this_month' | 'last_month' | 'last_3_months' | 'custom'>('this_month')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Set default custom dates when switching to custom preset
  const handleDatePresetChange = (value: string) => {
    setDatePreset(value as typeof datePreset)

    if (value === 'custom' && (!dateFrom || !dateTo)) {
      // Set default custom range to current month if not already set
      const today = new Date()
      setDateFrom(format(startOfMonth(today), 'yyyy-MM-dd'))
      setDateTo(format(endOfMonth(today), 'yyyy-MM-dd'))
    }
  }

  const currentDate = new Date()
  const currentMonth = currentDate.getMonth() + 1
  const currentYear = currentDate.getFullYear()

  // Get date range based on preset
  const getDateRange = () => {
    const today = new Date()

    switch (datePreset) {
      case 'this_month':
        return {
          from: format(startOfMonth(today), 'yyyy-MM-dd'),
          to: format(endOfMonth(today), 'yyyy-MM-dd'),
          month: today.getMonth() + 1,
          year: today.getFullYear()
        }
      case 'last_month':
        const lastMonth = subMonths(today, 1)
        return {
          from: format(startOfMonth(lastMonth), 'yyyy-MM-dd'),
          to: format(endOfMonth(lastMonth), 'yyyy-MM-dd'),
          month: lastMonth.getMonth() + 1,
          year: lastMonth.getFullYear()
        }
      case 'last_3_months':
        const threeMonthsAgo = subMonths(today, 2)
        return {
          from: format(startOfMonth(threeMonthsAgo), 'yyyy-MM-dd'),
          to: format(endOfMonth(today), 'yyyy-MM-dd'),
          month: today.getMonth() + 1,
          year: today.getFullYear()
        }
      case 'custom':
        // Validate custom dates and provide fallbacks
        const validFrom = dateFrom && dateFrom.trim() !== '' ? dateFrom : format(startOfMonth(today), 'yyyy-MM-dd')
        const validTo = dateTo && dateTo.trim() !== '' ? dateTo : format(endOfMonth(today), 'yyyy-MM-dd')

        return {
          from: validFrom,
          to: validTo,
          month: new Date(validFrom).getMonth() + 1,
          year: new Date(validFrom).getFullYear()
        }
      default:
        return {
          from: format(startOfMonth(today), 'yyyy-MM-dd'),
          to: format(endOfMonth(today), 'yyyy-MM-dd'),
          month: today.getMonth() + 1,
          year: today.getFullYear()
        }
    }
  }

  const fetchData = async () => {
    try {
      setLoading(true)
      const dateRange = getDateRange()

      // Get all drivers
      const driversData = await DriversService.getDrivers({ status: statusFilter === 'all' ? undefined : statusFilter })
      setDrivers(driversData)

      // Get expense stats for the selected date range
      const statsData = await ExpensesService.getExpenseStats(dateRange.month, dateRange.year)
      setExpenseStats(statsData)

      // Get driver summaries for the selected date range
      const summaries: Record<string, DriverExpenseSummary> = {}
      for (const driver of driversData) {
        try {
          const summary = await ExpensesService.getDriverExpenseSummary(driver.id, dateRange.month, dateRange.year)
          if (summary) {
            summaries[driver.id] = summary
          }
        } catch (error) {
          console.error(`Failed to get summary for driver ${driver.id}:`, error)
        }
      }
      setDriverSummaries(summaries)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [statusFilter, datePreset, dateFrom, dateTo])

  const handleExpenseAdded = () => {
    fetchData() // Refresh all data when an expense is added
  }

  // Filter drivers based on search and limit filters
  const filteredDrivers = drivers.filter(driver => {
    // Search filter
    if (searchTerm && !driver.full_name.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }

    // Limit filter
    if (limitFilter !== 'all') {
      const summary = driverSummaries[driver.id]
      if (!summary) return limitFilter === 'all'

      const overLimitCategories = Object.values(summary.categories).filter(cat => cat.status === 'over_limit')
      const nearLimitCategories = Object.values(summary.categories).filter(cat => cat.status === 'near_limit')

      if (limitFilter === 'over_limit' && overLimitCategories.length === 0) return false
      if (limitFilter === 'near_limit' && nearLimitCategories.length === 0) return false
    }

    return true
  })

  const driversOverLimit = Object.values(driverSummaries).filter(summary =>
    Object.values(summary.categories).some(cat => cat.status === 'over_limit')
  ).length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold">Expense Management</h1>
        <p className="text-muted-foreground">
          Manage operational and administrative expenses for drivers - {(() => {
            try {
              const range = getDateRange()
              const fromDate = new Date(range.from)
              const toDate = new Date(range.to)

              // Validate dates
              if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
                return 'Invalid date range'
              }

              return `${format(fromDate, 'MMM dd')} - ${format(toDate, 'MMM dd, yyyy')}`
            } catch (error) {
              return 'Invalid date range'
            }
          })()}
        </p>
      </div>

      {/* Stats Cards */}
      {expenseStats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{expenseStats.total_expenses.toFixed(0)} SAR</div>
              <p className="text-xs text-muted-foreground">Selected period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {expenseStats.total_approved.toFixed(0)} SAR
              </div>
              <p className="text-xs text-muted-foreground">
                {expenseStats.total_expenses > 0 ? ((expenseStats.total_approved / expenseStats.total_expenses) * 100).toFixed(1) : 0}% of total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Drivers Over Limit</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{driversOverLimit}</div>
              <p className="text-xs text-muted-foreground">Need attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payroll Deductions</CardTitle>
              <Users className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {expenseStats.payroll_deductions.toFixed(0)} SAR
              </div>
              <p className="text-xs text-muted-foreground">Excess amounts</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Basic Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search drivers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Driver Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Drivers</SelectItem>
                  <SelectItem value="active">Active Only</SelectItem>
                  <SelectItem value="inactive">Inactive Only</SelectItem>
                </SelectContent>
              </Select>

              <Select value={limitFilter} onValueChange={(value: any) => setLimitFilter(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Expense Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Expense Status</SelectItem>
                  <SelectItem value="over_limit">Over Limit Only</SelectItem>
                  <SelectItem value="near_limit">Near Limit Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Filters */}
            <div className="border-t pt-4">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Date Range</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Select value={datePreset} onValueChange={handleDatePresetChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="this_month">📅 This Month</SelectItem>
                    <SelectItem value="last_month">📆 Last Month</SelectItem>
                    <SelectItem value="last_3_months">📊 Last 3 Months</SelectItem>
                    <SelectItem value="custom">🎯 Custom Range</SelectItem>
                  </SelectContent>
                </Select>

                {datePreset === 'custom' && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">From:</span>
                      <Input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">To:</span>
                      <Input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  {(() => {
                    try {
                      const range = getDateRange()
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)

                      // Validate dates
                      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
                        return <span className="text-red-500">Invalid date range</span>
                      }

                      return (
                        <span>
                          {format(fromDate, 'MMM dd')} - {format(toDate, 'MMM dd, yyyy')}
                        </span>
                      )
                    } catch (error) {
                      return <span className="text-red-500">Invalid date range</span>
                    }
                  })()}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="flex items-center gap-4">
        <Badge variant="outline">
          {filteredDrivers.length} drivers shown
        </Badge>
        {driversOverLimit > 0 && (
          <Badge variant="destructive">
            {driversOverLimit} drivers over limit
          </Badge>
        )}
      </div>

      {/* Driver Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredDrivers.map((driver) => (
          <DriverExpenseCard
            key={driver.id}
            driver={driver}
            summary={driverSummaries[driver.id]}
            onExpenseAdded={handleExpenseAdded}
          />
        ))}
      </div>

      {filteredDrivers.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-32">
            <Users className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-muted-foreground">No drivers found matching your filters</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}