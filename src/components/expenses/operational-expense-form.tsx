'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { ExpensesService } from '@/lib/services/expenses'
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
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { AlertTriangle, CheckCircle, DollarSign } from 'lucide-react'

const operationalExpenseSchema = z.object({
  category_id: z.string().min(1, 'Category is required'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  expense_date: z.string().min(1, 'Date is required'),
  description: z.string().optional(),
})

type OperationalExpenseFormValues = z.infer<typeof operationalExpenseSchema>

interface OperationalExpenseFormProps {
  driver: Driver
  onSubmit: () => void
  onCancel: () => void
}

export function OperationalExpenseForm({ driver, onSubmit, onCancel }: OperationalExpenseFormProps) {
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<OperationalExpenseFormValues>({
    resolver: zodResolver(operationalExpenseSchema),
    defaultValues: {
      category_id: '',
      amount: 0,
      expense_date: format(new Date(), 'yyyy-MM-dd'),
      description: '',
    },
  })

  const watchedAmount = form.watch('amount')
  const watchedCategoryId = form.watch('category_id')

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const data = await ExpensesService.getCategoriesForVehicle(
          driver.vehicle_type as 'motorcycle' | 'car',
          'operational'
        )
        setCategories(data)
      } catch (error) {
        toast.error('Failed to load expense categories')
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [driver.vehicle_type])

  useEffect(() => {
    if (watchedCategoryId) {
      const category = categories.find(c => c.id === watchedCategoryId)
      setSelectedCategory(category || null)
    } else {
      setSelectedCategory(null)
    }
  }, [watchedCategoryId, categories])

  const handleSubmit = async (data: OperationalExpenseFormValues) => {
    setSubmitting(true)
    try {
      const expenseDate = new Date(data.expense_date)
      await ExpensesService.addExpense({
        driver_id: driver.id,
        category_id: data.category_id,
        type: 'operational',
        amount: data.amount,
        description: data.description,
        expense_date: data.expense_date,
        month: expenseDate.getMonth() + 1,
        year: expenseDate.getFullYear(),
      })

      toast.success('Expense added successfully')
      onSubmit()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add expense')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusPreview = () => {
    if (!selectedCategory || !selectedCategory.monthly_limit || !watchedAmount) {
      return null
    }

    const limit = selectedCategory.monthly_limit
    const isOverLimit = watchedAmount > limit
    const approvedAmount = isOverLimit ? limit : watchedAmount
    const excessAmount = isOverLimit ? watchedAmount - limit : 0

    return (
      <Card className={`mt-4 ${isOverLimit ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            {isOverLimit ? (
              <>
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-red-700">Exceeds Limit</span>
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-green-700">Within Limit</span>
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Category Limit:</p>
              <p className="font-medium">{limit.toFixed(2)} SAR</p>
            </div>
            <div>
              <p className="text-gray-600">Requested Amount:</p>
              <p className="font-medium">{watchedAmount.toFixed(2)} SAR</p>
            </div>
            <div>
              <p className="text-gray-600">Approved Amount:</p>
              <p className="font-medium text-green-600">{approvedAmount.toFixed(2)} SAR</p>
            </div>
            {excessAmount > 0 && (
              <div>
                <p className="text-gray-600">Excess (Payroll Deduction):</p>
                <p className="font-medium text-red-600">{excessAmount.toFixed(2)} SAR</p>
              </div>
            )}
          </div>

          {isOverLimit && (
            <div className="mt-3 p-3 bg-red-100 rounded-md">
              <p className="text-sm text-red-700">
                <strong>⚠️ Warning:</strong> The excess amount of {excessAmount.toFixed(2)} SAR will be
                flagged for payroll deduction with reason: "Exceeds {selectedCategory.name_en} Limit"
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    )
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
        <div className="p-2 rounded-full bg-blue-100">
          <DollarSign className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold">Operational Expense</h3>
          <p className="text-sm text-gray-600">
            Driver: {driver.full_name} • Vehicle: {driver.vehicle_type}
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
                <FormLabel>Expense Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select expense category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        <div className="flex items-center justify-between w-full">
                          <div>
                            <span>{category.name_en}</span>
                            <span className="text-gray-500 ml-2">({category.name_ar})</span>
                          </div>
                          {category.monthly_limit && (
                            <Badge variant="outline" className="ml-2">
                              Limit: {category.monthly_limit} SAR
                            </Badge>
                          )}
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
                <FormLabel>Amount (SAR)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter amount"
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
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (Optional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter expense description or notes"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {getStatusPreview()}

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