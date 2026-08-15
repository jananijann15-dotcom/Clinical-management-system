import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { patientSchema } from '../lib/validation'
import { useToast } from '../components/ui/Toast'
import api from '../services/api'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import RoleGuard from '../components/guards/RoleGuard'

export default function PatientsPage() {
  const [showModal, setShowModal] = React.useState(false)

  return (
    <div className="relative space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-semibold">Patients</h2>
        </div>
        <div className="flex items-center gap-3">
          <RoleGuard allowedRoles={["admin","receptionist","doctor","nurse"]} fallback={null}>
            <button
              onClick={() => setShowModal(true)}
              title="Add patient"
              className="rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Add Patient
            </button>
          </RoleGuard>
        </div>
      </div>

      <PatientTable />

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)} />
          <div className="z-10 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">New Patient</h3>
              <button onClick={() => setShowModal(false)} className="text-sm text-slate-500 hover:text-slate-700">Close</button>
            </div>
            <div className="mt-4">
              <CreatePatientButton />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CreatePatientButton() {
  const { success, error } = useToast()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: { first_name: '', last_name: '', dob: '', phone: '', email: '', gender: '', address: '', emergency_contact: '', insurance_id: '' },
  })

  const onSubmit = async (values) => {
    try {
      await api.post('/patients', values)
      reset()
      success('Patient created')
      window.dispatchEvent(new Event('patients:refresh'))
    } catch (err) {
      error(err.response?.data?.error?.message || err.message)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Patient</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="First name" required error={errors.first_name?.message} {...register('first_name')} />
            <Input label="Last name" required error={errors.last_name?.message} {...register('last_name')} />
            <Input label="DOB" type="date" error={errors.dob?.message} {...register('dob')} />
            <Input label="Gender" error={errors.gender?.message} {...register('gender')} />
            <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
            <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Emergency contact" error={errors.emergency_contact?.message} {...register('emergency_contact')} />
            <Input label="Insurance ID" error={errors.insurance_id?.message} {...register('insurance_id')} />
            <Input label="Address" error={errors.address?.message} {...register('address')} className="md:col-span-2" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" loading={isSubmitting}>Save Patient</Button>
            <Button type="button" variant="secondary" onClick={() => reset()}>Reset</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function PatientTable() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const load = () => {
    setLoading(true)
    api.get('/patients').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }

  React.useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener('patients:refresh', handler)
    return () => window.removeEventListener('patients:refresh', handler)
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading patients...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No patients yet.</p>

  return (
    <Card>
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">Gender</th>
            <th className="px-4 py-3 text-left">Phone</th>
            <th className="px-4 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((patient) => (
            <tr key={patient.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{patient.first_name} {patient.last_name}</td>
              <td className="px-4 py-3">{patient.gender || '-'}</td>
              <td className="px-4 py-3">{patient.phone || '-'}</td>
              <td className="px-4 py-3">
                <a href={`/patients/${patient.id}`} className="text-brand-600 hover:underline">View</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
