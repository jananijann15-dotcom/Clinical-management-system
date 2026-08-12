import React from 'react'
import api from '../services/api'

export default function PharmacyPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Pharmacy</h2>
        <CreateMedicineButton />
      </div>
      <MedicineTable />
    </div>
  )
}

function CreateMedicineButton() {
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState({ name: '', strength: '', dosage_form: '', manufacturer: '' })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/pharmacy/medicines', form)
      setOpen(false)
      setForm({ name: '', strength: '', dosage_form: '', manufacturer: '' })
      window.dispatchEvent(new Event('pharmacy:refresh'))
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={() => setOpen(true)} className="rounded-xl bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700">Add Medicine</button>
      {open && (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">New Medicine</h3>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Name</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Strength</span>
              <input value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Dosage form</span>
              <input value={form.dosage_form} onChange={(e) => setForm({ ...form, dosage_form: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Manufacturer</span>
              <input value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
          </div>
          <div className="flex gap-2">
            <button disabled={loading} type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{loading ? 'Saving...' : 'Save Medicine'}</button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-800">Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}

function MedicineTable() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const load = () => {
    setLoading(true)
    api.get('/pharmacy/medicines').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }

  React.useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener('pharmacy:refresh', handler)
    return () => window.removeEventListener('pharmacy:refresh', handler)
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading medicines...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No medicines yet.</p>

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">Strength</th>
            <th className="px-4 py-3 text-left">Form</th>
            <th className="px-4 py-3 text-left">Manufacturer</th>
          </tr>
        </thead>
        <tbody>
          {items.map((medicine) => (
            <tr key={medicine.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{medicine.name}</td>
              <td className="px-4 py-3">{medicine.strength || '-'}</td>
              <td className="px-4 py-3">{medicine.dosage_form || '-'}</td>
              <td className="px-4 py-3">{medicine.manufacturer || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
