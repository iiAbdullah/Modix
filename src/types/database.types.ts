export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      drivers: {
        Row: {
          bank_account: string | null
          created_at: string | null
          email: string | null
          full_name: string
          id: string
          id_number: string
          keeta_driver_id: string | null
          mobile: string | null
          start_date: string | null
          status: string
          updated_at: string | null
          vehicle_type: string
        }
        Insert: {
          bank_account?: string | null
          created_at?: string | null
          email?: string | null
          full_name: string
          id?: string
          id_number: string
          keeta_driver_id?: string | null
          mobile?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string | null
          vehicle_type: string
        }
        Update: {
          bank_account?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string
          id?: string
          id_number?: string
          keeta_driver_id?: string | null
          mobile?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string | null
          vehicle_type?: string
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          monthly_limit: number | null
          name_ar: string
          name_en: string
          type: string
          updated_at: string | null
          vehicle_specific: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          monthly_limit?: number | null
          name_ar: string
          name_en: string
          type: string
          updated_at?: string | null
          vehicle_specific?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          monthly_limit?: number | null
          name_ar?: string
          name_en?: string
          type?: string
          updated_at?: string | null
          vehicle_specific?: string | null
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          approved_amount: number | null
          approved_by: string | null
          category_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          distribution_data: Json | null
          distribution_method: string | null
          driver_id: string | null
          excess_amount: number | null
          expense_date: string
          id: string
          month: number
          receipt_url: string | null
          status: string | null
          type: string
          updated_at: string | null
          year: number
        }
        Insert: {
          amount: number
          approved_amount?: number | null
          approved_by?: string | null
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          distribution_data?: Json | null
          distribution_method?: string | null
          driver_id?: string | null
          excess_amount?: number | null
          expense_date?: string
          id?: string
          month: number
          receipt_url?: string | null
          status?: string | null
          type: string
          updated_at?: string | null
          year: number
        }
        Update: {
          amount?: number
          approved_amount?: number | null
          approved_by?: string | null
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          distribution_data?: Json | null
          distribution_method?: string | null
          driver_id?: string | null
          excess_amount?: number | null
          expense_date?: string
          id?: string
          month?: number
          receipt_url?: string | null
          status?: string | null
          type?: string
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_deductions: {
        Row: {
          amount: number
          created_at: string | null
          driver_id: string | null
          expense_id: string | null
          id: string
          month: number
          reason: string
          status: string | null
          year: number
        }
        Insert: {
          amount: number
          created_at?: string | null
          driver_id?: string | null
          expense_id?: string | null
          id?: string
          month: number
          reason: string
          status?: string | null
          year: number
        }
        Update: {
          amount?: number
          created_at?: string | null
          driver_id?: string | null
          expense_id?: string | null
          id?: string
          month?: number
          reason?: string
          status?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "payroll_deductions_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_deductions_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
