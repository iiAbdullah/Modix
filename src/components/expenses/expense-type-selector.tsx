'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { DriverExpenseSummary } from '@/types/expense.types'
import { Wrench, Building2, TrendingUp, AlertCircle } from 'lucide-react'

interface ExpenseTypeSelectorProps {
  onSelect: (type: 'operational' | 'administrative') => void
  summary?: DriverExpenseSummary
}

export function ExpenseTypeSelector({ onSelect, summary }: ExpenseTypeSelectorProps) {
  const overLimitCount = summary ?
    Object.values(summary.categories).filter(cat => cat.status === 'over_limit').length : 0

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      {summary && (
        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-600">
              {summary.total_spent.toFixed(0)} SAR
            </p>
            <p className="text-sm text-gray-600">Total This Month</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <AlertCircle className={`h-5 w-5 ${overLimitCount > 0 ? 'text-red-600' : 'text-green-600'}`} />
            </div>
            <p className={`text-2xl font-bold ${overLimitCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {overLimitCount}
            </p>
            <p className="text-sm text-gray-600">Over Limit</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Building2 className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-purple-600">
              {Object.keys(summary.categories).length}
            </p>
            <p className="text-sm text-gray-600">Categories</p>
          </div>
        </div>
      )}

      {/* Expense Type Selection */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Operational Expenses */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-500">
          <CardHeader className="text-center">
            <div className="mx-auto p-3 rounded-full bg-blue-100 w-fit">
              <Wrench className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="text-xl">
              Operational Expenses
            </CardTitle>
            <CardDescription className="text-base">
              مصاريف تشغيلية
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm text-gray-600">
              <p>• Always tied to specific driver and month</p>
              <p>• Automatic limit checking</p>
              <p>• Excess amounts flagged for payroll deduction</p>
            </div>

            <div className="space-y-1 text-xs">
              <p className="font-medium">Categories & Limits (SAR):</p>
              <div className="grid grid-cols-2 gap-1">
                <span>• Internet: 115</span>
                <span>• Oil: 100</span>
                <span>• Maintenance: 200</span>
                <span>• Bike Fuel: 300</span>
                <span>• Car Fuel: 700</span>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={() => onSelect('operational')}
            >
              Add Operational Expense
            </Button>
          </CardContent>
        </Card>

        {/* Administrative Expenses */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-purple-500">
          <CardHeader className="text-center">
            <div className="mx-auto p-3 rounded-full bg-purple-100 w-fit">
              <Building2 className="h-8 w-8 text-purple-600" />
            </div>
            <CardTitle className="text-xl">
              Administrative Expenses
            </CardTitle>
            <CardDescription className="text-base">
              مصاريف إدارية
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm text-gray-600">
              <p>• Fixed or company-wide costs</p>
              <p>• Can be assigned per driver or split</p>
              <p>• Flexible distribution methods</p>
            </div>

            <div className="space-y-1 text-xs">
              <p className="font-medium">Examples:</p>
              <div className="space-y-1">
                <span>• Iqama Renewal</span>
                <span>• Insurance</span>
                <span>• Housing</span>
                <span>• Government Expenses</span>
                <span>• Admin Staff Salaries</span>
              </div>
            </div>

            <Button
              className="w-full"
              variant="outline"
              onClick={() => onSelect('administrative')}
            >
              Add Administrative Expense
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}