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
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Patients</h2>
        <RoleGuard fallback={null}>
          <CreatePatientButton />
        </RoleGuard>
      </div>
      <PatientTable />
    </div>
  )
}

function CreatePatientButton() {
  const { success, error } = useToast()
  const {
    register,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: { first_name: '', last_name: '', phone: '', email: '', gender: '', address: '' },
  })

  const onSubmit = async (values) => {
    try {
      await api.post('/patients', values)
      reset({ first_name: '', last_name: '', phone: '', email: '', gender: '', address: '' })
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
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="First name" required error={errors.first_name?.message} {...register('first_name')} />
            <Input label="Last name" required error={errors.last_name?.message} {...register('last_name')} />
            <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
            <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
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
