'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ExpenseTypeSelector } from './expense-type-selector'
import { OperationalExpenseForm } from './operational-expense-form'
import { AdministrativeExpenseForm } from './administrative-expense-form'
import type { Driver } from '@/types/driver.types'
import type { DriverExpenseSummary } from '@/types/expense.types'
import { Car, Bike, Plus, AlertTriangle, CheckCircle } from 'lucide-react'

interface DriverExpenseCardProps {
  driver: Driver
  summary?: DriverExpenseSummary
  onExpenseAdded: () => void
}

export function DriverExpenseCard({ driver, summary, onExpenseAdded }: DriverExpenseCardProps) {
  const [showModal, setShowModal] = useState(false)
  const [expenseType, setExpenseType] = useState<'operational' | 'administrative' | null>(null)

  const handleExpenseTypeSelect = (type: 'operational' | 'administrative') => {
    setExpenseType(type)
  }

  const handleExpenseAdded = () => {
    onExpenseAdded()
    setShowModal(false)
    setExpenseType(null)
  }

  const handleCancel = () => {
    setShowModal(false)
    setExpenseType(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'within_limit': return 'bg-green-500'
      case 'near_limit': return 'bg-yellow-500'
      case 'over_limit': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'within_limit': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'near_limit':
      case 'over_limit': return <AlertTriangle className="h-4 w-4 text-red-600" />
      default: return null
    }
  }

  const overLimitCategories = summary ?
    Object.values(summary.categories).filter(cat => cat.status === 'over_limit').length : 0

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-full bg-gray-100">
                {driver.vehicle_type === 'motorcycle' ? (
                  <Bike className="h-6 w-6 text-blue-600" />
                ) : (
                  <Car className="h-6 w-6 text-green-600" />
                )}
              </div>
              <div>
                <CardTitle className="text-lg">{driver.full_name}</CardTitle>
                <p className="text-sm text-gray-500 capitalize">
                  {driver.vehicle_type} • {driver.status}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {summary ? (
            <>
              {/* Monthly Summary */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {summary.total_spent.toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500">Total Spent</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {summary.total_approved.toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500">Approved</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-yellow-600">
                    {summary.total_pending.toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500">Pending</p>
                </div>
              </div>

              {/* Status Badge */}
              {overLimitCategories > 0 && (
                <Badge variant="destructive" className="w-full justify-center">
                  {overLimitCategories} Categories Over Limit
                </Badge>
              )}

              {/* Category Limits */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">Expense Categories</h4>
                {Object.values(summary.categories).map((category, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(category.status)}
                        <span>{category.category_name}</span>
                      </div>
                      <span className="text-gray-500">
                        {category.spent.toFixed(0)} / {category.limit.toFixed(0)} SAR
                      </span>
                    </div>
                    <Progress
                      value={Math.min((category.spent / category.limit) * 100, 100)}
                      className="h-2"
                      style={{
                        '--progress-background': getStatusColor(category.status)
                      } as any}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No expense data for current month</p>
              <p className="text-sm">Click "Add Expense" to get started</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Expenses for {driver.full_name} - {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
            </DialogTitle>
          </DialogHeader>

          {!expenseType ? (
            <ExpenseTypeSelector
              onSelect={handleExpenseTypeSelect}
              summary={summary}
            />
          ) : expenseType === 'operational' ? (
            <OperationalExpenseForm
              driver={driver}
              onSubmit={handleExpenseAdded}
              onCancel={handleCancel}
            />
          ) : (
            <AdministrativeExpenseForm
              driver={driver}
              onSubmit={handleExpenseAdded}
              onCancel={handleCancel}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}