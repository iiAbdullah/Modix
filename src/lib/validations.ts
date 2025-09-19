import { z } from 'zod'

export const driverSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  id_number: z.string().min(10, 'ID number must be at least 10 characters'),
  vehicle_type: z.enum(['motorcycle', 'car'], {
    required_error: 'Vehicle type is required',
  }),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  mobile: z.string().optional(),
  bank_account: z.string().optional(),
  start_date: z.string().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
  keeta_driver_id: z.string().optional(),
})

export type DriverFormValues = z.infer<typeof driverSchema>