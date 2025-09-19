import { Database } from './database.types'

// Base expense types from Supabase
export type ExpenseCategory = Database['public']['Tables']['expense_categories']['Row']
export type Expense = Database['public']['Tables']['expenses']['Row']
export type ExpenseInsert = Database['public']['Tables']['expenses']['Insert']
export type ExpenseUpdate = Database['public']['Tables']['expenses']['Update']
export type PayrollDeduction = Database['public']['Tables']['payroll_deductions']['Row']

// Enhanced types for the application
export interface ExpenseWithDetails extends Expense {
  category?: ExpenseCategory
  driver?: {
    id: string
    full_name: string
    vehicle_type: string
  }
}

export interface ExpenseFormData {
  driver_id: string
  category_id: string
  type: 'operational' | 'administrative'
  amount: number
  description?: string
  distribution_method?: 'single' | 'equal_split' | 'custom'
  distribution_data?: any
  expense_date: string
  month: number
  year: number
}

export interface ExpenseSearchFilters {
  driver_id?: string
  category_id?: string
  type?: 'operational' | 'administrative' | 'all'
  status?: 'pending' | 'approved' | 'rejected' | 'partially_approved' | 'all'
  month?: number
  year?: number
  date_from?: string
  date_to?: string
  preset?: 'this_month' | 'last_month' | 'last_3_months' | 'custom'
}

export interface DriverExpenseSummary {
  driver_id: string
  driver_name: string
  vehicle_type: string
  total_spent: number
  total_approved: number
  total_pending: number
  categories: {
    [category_id: string]: {
      category_name: string
      limit: number
      spent: number
      remaining: number
      status: 'within_limit' | 'near_limit' | 'over_limit'
    }
  }
}

export interface ExpenseStats {
  total_expenses: number
  total_approved: number
  total_pending: number
  drivers_over_limit: number
  payroll_deductions: number
  by_category: {
    [category_id: string]: {
      name: string
      total: number
      count: number
    }
  }
}