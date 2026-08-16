import React from 'react'
import api from '../services/api'

export default function PrescriptionsPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Prescriptions</h2>
      <PrescriptionTable />
    </div>
  )
}

function PrescriptionTable() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const load = () => {
    setLoading(true)
    api.get('/prescriptions').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }

  React.useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener('prescriptions:refresh', handler)
    return () => window.removeEventListener('prescriptions:refresh', handler)
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading prescriptions...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No prescriptions yet.</p>

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">ID</th>
            <th className="px-4 py-3 text-left">Patient</th>
            <th className="px-4 py-3 text-left">Physician</th>
            <th className="px-4 py-3 text-left">Items</th>
            <th className="px-4 py-3 text-left">Notes</th>
          </tr>
        </thead>
        <tbody>
          {items.map((prescription) => (
            <tr key={prescription.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{prescription.id}</td>
              <td className="px-4 py-3">{prescription.patient_id}</td>
              <td className="px-4 py-3">{prescription.physician_id}</td>
              <td className="px-4 py-3">{prescription.items?.length || 0}</td>
              <td className="px-4 py-3">{prescription.notes || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
