import React from 'react'
import api from '../services/api'

const STATUS_FLOW = ['pending', 'approved', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show']

export default function AppointmentsPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Appointments</h2>
        <CreateAppointmentButton />
      </div>
      <AppointmentTable />
    </div>
  )
}

function CreateAppointmentButton() {
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState({ patient_id: '', physician_id: '', scheduled_at: '', reason: '' })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/appointments', { ...form, scheduled_at: new Date(form.scheduled_at).toISOString() })
      setOpen(false)
      setForm({ patient_id: '', physician_id: '', scheduled_at: '', reason: '' })
      window.dispatchEvent(new Event('appointments:refresh'))
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={() => setOpen(true)} className="rounded-xl bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700">Book Appointment</button>
      {open && (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">New Appointment</h3>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Patient ID</span>
              <input value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Physician ID</span>
              <input value={form.physician_id} onChange={(e) => setForm({ ...form, physician_id: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block text-slate-600">Scheduled at</span>
              <input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block text-slate-600">Reason</span>
              <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
          </div>
          <div className="flex gap-2">
            <button disabled={loading} type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{loading ? 'Booking...' : 'Book Appointment'}</button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-800">Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}

function AppointmentTable() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const load = () => {
    setLoading(true)
    api.get('/appointments').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }

  React.useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener('appointments:refresh', handler)
    return () => window.removeEventListener('appointments:refresh', handler)
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading appointments...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No appointments yet.</p>

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">Patient</th>
            <th className="px-4 py-3 text-left">Physician</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Scheduled</th>
            <th className="px-4 py-3 text-left">Transition</th>
          </tr>
        </thead>
        <tbody>
          {items.map((appt) => (
            <tr key={appt.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{appt.patient_id}</td>
              <td className="px-4 py-3">{appt.physician_id}</td>
              <td className="px-4 py-3">{appt.status}</td>
              <td className="px-4 py-3">{appt.scheduled_at ? new Date(appt.scheduled_at).toLocaleString() : '-'}</td>
              <td className="px-4 py-3">
                <StatusTransition appointment={appt} onChanged={load} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function StatusTransition({ appointment, onChanged }) {
  const [value, setValue] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!value) return
    setLoading(true)
    try {
      await api.patch(`/appointments/${appointment.id}`, { status: value })
      onChanged()
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <select value={value} onChange={(e) => setValue(e.target.value)} className="rounded-xl border border-slate-200 px-2 py-1 text-xs dark:border-slate-800">
        <option value="">Status</option>
        {STATUS_FLOW.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <button disabled={loading} type="submit" className="rounded-xl bg-brand-600 px-3 py-1 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{loading ? 'Saving' : 'Update'}</button>
    </form>
  )
}
