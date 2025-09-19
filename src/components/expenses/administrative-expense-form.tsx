'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { ExpensesService } from '@/lib/services/expenses'
import { DriversService } from '@/lib/services/drivers'
import type { Driver } from '@/types/driver.types'
import type { ExpenseCategory } from '@/types/expense.types'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { Building2, User, Users, Percent } from 'lucide-react'

const administrativeExpenseSchema = z.object({
  category_id: z.string().min(1, 'Category is required'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  expense_date: z.string().min(1, 'Date is required'),
  description: z.string().min(1, 'Description is required'),
  distribution_method: z.enum(['single', 'equal_split', 'custom']),
  selected_drivers: z.array(z.string()).optional(),
})

type AdministrativeExpenseFormValues = z.infer<typeof administrativeExpenseSchema>

interface AdministrativeExpenseFormProps {
  driver: Driver
  onSubmit: () => void
  onCancel: () => void
}

export function AdministrativeExpenseForm({ driver, onSubmit, onCancel }: AdministrativeExpenseFormProps) {
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [allDrivers, setAllDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<AdministrativeExpenseFormValues>({
    resolver: zodResolver(administrativeExpenseSchema),
    defaultValues: {
      category_id: '',
      amount: 0,
      expense_date: format(new Date(), 'yyyy-MM-dd'),
      description: '',
      distribution_method: 'single',
      selected_drivers: [],
    },
  })

  const watchedDistributionMethod = form.watch('distribution_method')
  const watchedAmount = form.watch('amount')
  const watchedSelectedDrivers = form.watch('selected_drivers') || []

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [categoriesData, driversData] = await Promise.all([
          ExpensesService.getExpenseCategories('administrative'),
          DriversService.getDrivers({ status: 'active' })
        ])
        setCategories(categoriesData)
        setAllDrivers(driversData)
      } catch (error) {
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleSubmit = async (data: AdministrativeExpenseFormValues) => {
    setSubmitting(true)
    try {
      const expenseDate = new Date(data.expense_date)

      if (data.distribution_method === 'single') {
        // Single driver expense
        await ExpensesService.addExpense({
          driver_id: driver.id,
          category_id: data.category_id,
          type: 'administrative',
          amount: data.amount,
          description: data.description,
          distribution_method: 'single',
          expense_date: data.expense_date,
          month: expenseDate.getMonth() + 1,
          year: expenseDate.getFullYear(),
        })
      } else if (data.distribution_method === 'equal_split') {
        // Split equally among all active drivers
        const activeDrivers = allDrivers.filter(d => d.status === 'active')
        const amountPerDriver = data.amount / activeDrivers.length

        for (const splitDriver of activeDrivers) {
          await ExpensesService.addExpense({
            driver_id: splitDriver.id,
            category_id: data.category_id,
            type: 'administrative',
            amount: amountPerDriver,
            description: `${data.description} (Split among ${activeDrivers.length} drivers)`,
            distribution_method: 'equal_split',
            distribution_data: {
              total_amount: data.amount,
              total_drivers: activeDrivers.length,
              amount_per_driver: amountPerDriver
            },
            expense_date: data.expense_date,
            month: expenseDate.getMonth() + 1,
            year: expenseDate.getFullYear(),
          })
        }
      } else if (data.distribution_method === 'custom' && data.selected_drivers) {
        // Custom distribution among selected drivers
        const selectedDriversList = allDrivers.filter(d => data.selected_drivers?.includes(d.id))
        const amountPerDriver = data.amount / selectedDriversList.length

        for (const splitDriver of selectedDriversList) {
          await ExpensesService.addExpense({
            driver_id: splitDriver.id,
            category_id: data.category_id,
            type: 'administrative',
            amount: amountPerDriver,
            description: `${data.description} (Custom split among ${selectedDriversList.length} drivers)`,
            distribution_method: 'custom',
            distribution_data: {
              total_amount: data.amount,
              selected_drivers: data.selected_drivers,
              amount_per_driver: amountPerDriver
            },
            expense_date: data.expense_date,
            month: expenseDate.getMonth() + 1,
            year: expenseDate.getFullYear(),
          })
        }
      }

      toast.success('Administrative expense added successfully')
      onSubmit()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add expense')
    } finally {
      setSubmitting(false)
    }
  }

  const getDistributionPreview = () => {
    if (!watchedAmount) return null

    switch (watchedDistributionMethod) {
      case 'single':
        return (
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-700">Single Driver Assignment</span>
              </div>
              <p className="text-sm text-blue-600">
                Full amount of {watchedAmount.toFixed(2)} SAR will be assigned to {driver.full_name}
              </p>
            </CardContent>
          </Card>
        )

      case 'equal_split':
        const activeDrivers = allDrivers.filter(d => d.status === 'active')
        const amountPerDriver = activeDrivers.length > 0 ? watchedAmount / activeDrivers.length : 0
        return (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-green-600" />
                <span className="font-medium text-green-700">Equal Split Distribution</span>
              </div>
              <p className="text-sm text-green-600">
                {watchedAmount.toFixed(2)} SAR ÷ {activeDrivers.length} active drivers = {amountPerDriver.toFixed(2)} SAR per driver
              </p>
            </CardContent>
          </Card>
        )

      case 'custom':
        const selectedCount = watchedSelectedDrivers.length
        const customAmountPerDriver = selectedCount > 0 ? watchedAmount / selectedCount : 0
        return (
          <Card className="border-purple-200 bg-purple-50">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <Percent className="h-4 w-4 text-purple-600" />
                <span className="font-medium text-purple-700">Custom Distribution</span>
              </div>
              <p className="text-sm text-purple-600">
                {selectedCount > 0 ? (
                  `${watchedAmount.toFixed(2)} SAR ÷ ${selectedCount} selected drivers = ${customAmountPerDriver.toFixed(2)} SAR per driver`
                ) : (
                  'Please select drivers for custom distribution'
                )}
              </p>
            </CardContent>
          </Card>
        )

      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="p-2 rounded-full bg-purple-100">
          <Building2 className="h-5 w-5 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold">Administrative Expense</h3>
          <p className="text-sm text-gray-600">
            Fixed or company-wide costs
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="category_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expense Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select expense type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        <div>
                          <span>{category.name_en}</span>
                          <span className="text-gray-500 ml-2">({category.name_ar})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="expense_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expense Date</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Total Amount (SAR)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter total amount"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="distribution_method"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Distribution Method</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select distribution method" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="single">
                      👤 Assign to This Driver Only
                    </SelectItem>
                    <SelectItem value="equal_split">
                      ⚖️ Split Equally Among All Active Drivers
                    </SelectItem>
                    <SelectItem value="custom">
                      📊 Custom Distribution
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {watchedDistributionMethod === 'custom' && (
            <FormField
              control={form.control}
              name="selected_drivers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Drivers</FormLabel>
                  <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto p-3 border rounded-md">
                    {allDrivers.filter(d => d.status === 'active').map((driverOption) => (
                      <div key={driverOption.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={driverOption.id}
                          checked={field.value?.includes(driverOption.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...(field.value || []), driverOption.id])
                            } else {
                              field.onChange(field.value?.filter(id => id !== driverOption.id))
                            }
                          }}
                        />
                        <label
                          htmlFor={driverOption.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {driverOption.full_name}
                        </label>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter detailed description of the administrative expense"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {getDistributionPreview()}

          <div className="flex gap-4 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding Expense...' : 'Add Expense'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}