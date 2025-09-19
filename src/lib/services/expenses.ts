import { supabase } from '@/lib/supabase/client'
import type {
  ExpenseCategory,
  Expense,
  ExpenseInsert,
  ExpenseUpdate,
  ExpenseWithDetails,
  ExpenseSearchFilters,
  DriverExpenseSummary,
  ExpenseStats,
  PayrollDeduction
} from '@/types/expense.types'

export class ExpensesService {
  // Get all expense categories
  static async getExpenseCategories(type?: 'operational' | 'administrative'): Promise<ExpenseCategory[]> {
    let query = supabase
      .from('expense_categories')
      .select('*')
      .eq('is_active', true)
      .order('name_en')

    if (type) {
      query = query.eq('type', type)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch expense categories: ${error.message}`)
    }

    return data || []
  }

  // Get categories filtered by vehicle type
  static async getCategoriesForVehicle(vehicleType: 'motorcycle' | 'car', type?: 'operational' | 'administrative'): Promise<ExpenseCategory[]> {
    let query = supabase
      .from('expense_categories')
      .select('*')
      .eq('is_active', true)
      .in('vehicle_specific', ['both', vehicleType])
      .order('name_en')

    if (type) {
      query = query.eq('type', type)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch expense categories: ${error.message}`)
    }

    return data || []
  }

  // Add a new expense
  static async addExpense(expenseData: ExpenseInsert): Promise<Expense> {
    // Get category to check limits for operational expenses
    if (expenseData.type === 'operational' && expenseData.category_id) {
      const category = await this.getCategoryById(expenseData.category_id)

      if (category?.monthly_limit && expenseData.amount > category.monthly_limit) {
        // Set approved amount to limit and mark as partially approved
        expenseData.approved_amount = category.monthly_limit
        expenseData.status = 'partially_approved'

        // The excess_amount will be calculated automatically by the database
      } else {
        expenseData.approved_amount = expenseData.amount
        expenseData.status = 'approved'
      }
    } else {
      // Administrative expenses are pending by default
      expenseData.status = 'pending'
    }

    const { data, error } = await supabase
      .from('expenses')
      .insert(expenseData)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to add expense: ${error.message}`)
    }

    // If there's an excess amount, create payroll deduction
    if (data.excess_amount && data.excess_amount > 0 && data.category_id) {
      const category = await this.getCategoryById(data.category_id)
      await this.createPayrollDeduction({
        driver_id: data.driver_id!,
        expense_id: data.id,
        amount: data.excess_amount,
        reason: `Exceeds ${category?.name_en} Limit`,
        month: data.month,
        year: data.year
      })
    }

    return data
  }

  // Get category by ID
  static async getCategoryById(id: string): Promise<ExpenseCategory | null> {
    const { data, error } = await supabase
      .from('expense_categories')
      .select('*')
      .eq('id', id)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to fetch category: ${error.message}`)
    }

    return data || null
  }

  // Create payroll deduction
  static async createPayrollDeduction(deductionData: Omit<PayrollDeduction, 'id' | 'created_at' | 'status'>): Promise<void> {
    const { error } = await supabase
      .from('payroll_deductions')
      .insert({
        ...deductionData,
        status: 'pending'
      })

    if (error) {
      throw new Error(`Failed to create payroll deduction: ${error.message}`)
    }
  }

  // Get expenses with details
  static async getExpenses(filters?: ExpenseSearchFilters): Promise<ExpenseWithDetails[]> {
    let query = supabase
      .from('expenses')
      .select(`
        *,
        category:expense_categories(*),
        driver:drivers(id, full_name, vehicle_type)
      `)
      .order('created_at', { ascending: false })

    // Apply filters
    if (filters?.driver_id) {
      query = query.eq('driver_id', filters.driver_id)
    }
    if (filters?.category_id) {
      query = query.eq('category_id', filters.category_id)
    }
    if (filters?.type && filters.type !== 'all') {
      query = query.eq('type', filters.type)
    }
    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }
    if (filters?.month) {
      query = query.eq('month', filters.month)
    }
    if (filters?.year) {
      query = query.eq('year', filters.year)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch expenses: ${error.message}`)
    }

    return data || []
  }

  // Get driver expense summary for current month
  static async getDriverExpenseSummary(driverId: string, month: number, year: number): Promise<DriverExpenseSummary | null> {
    // Get driver info
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id, full_name, vehicle_type')
      .eq('id', driverId)
      .single()

    if (driverError || !driver) {
      return null
    }

    // Get driver's expenses for the month
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select(`
        *,
        category:expense_categories(*)
      `)
      .eq('driver_id', driverId)
      .eq('month', month)
      .eq('year', year)

    if (expensesError) {
      throw new Error(`Failed to fetch driver expenses: ${expensesError.message}`)
    }

    // Get operational categories for this vehicle type
    const operationalCategories = await this.getCategoriesForVehicle(
      driver.vehicle_type as 'motorcycle' | 'car',
      'operational'
    )

    const categories: DriverExpenseSummary['categories'] = {}
    let totalSpent = 0
    let totalApproved = 0
    let totalPending = 0

    // Initialize categories
    operationalCategories.forEach(category => {
      categories[category.id] = {
        category_name: category.name_en,
        limit: category.monthly_limit || 0,
        spent: 0,
        remaining: category.monthly_limit || 0,
        status: 'within_limit'
      }
    })

    // Calculate spent amounts
    expenses?.forEach(expense => {
      totalSpent += expense.amount

      if (expense.status === 'approved' || expense.status === 'partially_approved') {
        totalApproved += expense.approved_amount || expense.amount
      } else {
        totalPending += expense.amount
      }

      if (expense.category_id && categories[expense.category_id]) {
        categories[expense.category_id].spent += expense.amount
        categories[expense.category_id].remaining = Math.max(0,
          categories[expense.category_id].limit - categories[expense.category_id].spent
        )

        // Update status
        const spentRatio = categories[expense.category_id].spent / categories[expense.category_id].limit
        if (spentRatio > 1) {
          categories[expense.category_id].status = 'over_limit'
        } else if (spentRatio >= 0.8) {
          categories[expense.category_id].status = 'near_limit'
        }
      }
    })

    return {
      driver_id: driver.id,
      driver_name: driver.full_name,
      vehicle_type: driver.vehicle_type,
      total_spent: totalSpent,
      total_approved: totalApproved,
      total_pending: totalPending,
      categories
    }
  }

  // Get expense statistics
  static async getExpenseStats(month: number, year: number): Promise<ExpenseStats> {
    const { data: expenses, error } = await supabase
      .from('expenses')
      .select(`
        *,
        category:expense_categories(name_en)
      `)
      .eq('month', month)
      .eq('year', year)

    if (error) {
      throw new Error(`Failed to fetch expense stats: ${error.message}`)
    }

    const stats: ExpenseStats = {
      total_expenses: 0,
      total_approved: 0,
      total_pending: 0,
      drivers_over_limit: 0,
      payroll_deductions: 0,
      by_category: {}
    }

    expenses?.forEach(expense => {
      stats.total_expenses += expense.amount

      if (expense.status === 'approved' || expense.status === 'partially_approved') {
        stats.total_approved += expense.approved_amount || expense.amount
      } else {
        stats.total_pending += expense.amount
      }

      if (expense.excess_amount && expense.excess_amount > 0) {
        stats.payroll_deductions += expense.excess_amount
      }

      // Category breakdown
      if (expense.category && expense.category.name_en) {
        const categoryName = expense.category.name_en
        if (!stats.by_category[expense.category_id!]) {
          stats.by_category[expense.category_id!] = {
            name: categoryName,
            total: 0,
            count: 0
          }
        }
        stats.by_category[expense.category_id!].total += expense.amount
        stats.by_category[expense.category_id!].count += 1
      }
    })

    return stats
  }

  // Update expense
  static async updateExpense(id: string, updates: ExpenseUpdate): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update expense: ${error.message}`)
    }

    return data
  }

  // Delete expense
  static async deleteExpense(id: string): Promise<void> {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)

    if (error) {
      throw new Error(`Failed to delete expense: ${error.message}`)
    }
  }
}