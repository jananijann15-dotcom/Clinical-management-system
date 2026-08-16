import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const patientSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(100),
  last_name: z.string().min(1, 'Last name is required').max(100),
  phone: z.string().optional().or(z.literal('')),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  gender: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
})

export const appointmentSchema = z.object({
  patient_id: z.string().min(1, 'Patient is required'),
  physician_id: z.string().min(1, 'Physician is required'),
  scheduled_at: z.string().min(1, 'Date and time is required'),
  reason: z.string().optional().or(z.literal('')),
})

export type LoginInput = z.infer<typeof loginSchema>
export type PatientInput = z.infer<typeof patientSchema>
export type AppointmentInput = z.infer<typeof appointmentSchema>
