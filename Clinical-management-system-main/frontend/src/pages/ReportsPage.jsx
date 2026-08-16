import React from 'react'
import api from '../services/api'

export default function ReportsPage() {
  const [report, setReport] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  React.useEffect(() => {
    Promise.all([
      api.get('/reports/patients'),
      api.get('/reports/revenue'),
      api.get('/reports/appointments'),
    ])
      .then(([patients, revenue, appointments]) => setReport({ patients: patients.data, revenue: revenue.data, appointments: appointments.data }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading reports...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!report) return null

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="font-semibold">Patients</h3>
        <p className="mt-2 text-2xl">{report.patients.total_patients}</p>
      </div>
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="font-semibold">Revenue</h3>
        <p className="mt-2 text-2xl">{report.revenue.collected_revenue}</p>
        <p className="text-xs text-slate-500">{report.revenue.invoices} invoices</p>
      </div>
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="font-semibold">Appointments</h3>
        <p className="mt-2 text-2xl">{report.appointments.appointments}</p>
        <p className="text-xs text-slate-500">{JSON.stringify(report.appointments.by_status)}</p>
      </div>
    </div>
  )
}
