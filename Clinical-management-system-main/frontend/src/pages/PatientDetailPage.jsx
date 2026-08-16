import React from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'

export default function PatientDetailPage() {
  const { id } = useParams()
  const [patient, setPatient] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')
  const [summary, setSummary] = React.useState(null)
  const [summaryLoading, setSummaryLoading] = React.useState(false)

  React.useEffect(() => {
    api.get(`/patients/${id}`).then(({ data }) => { setPatient(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }, [id])

  const loadSummary = async () => {
    setSummaryLoading(true)
    try {
      const { data } = await api.post(`/ai/patient-summary/${id}`, {})
      setSummary(data)
    } catch (err) {
      setSummary({ summary: 'Failed to load AI summary.' })
    } finally {
      setSummaryLoading(false)
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Loading patient...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!patient) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{patient.first_name} {patient.last_name}</h2>
          <p className="text-sm text-slate-500">Patient record and clinical timeline</p>
        </div>
        <button onClick={loadSummary} disabled={summaryLoading} className="rounded-xl bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
          {summaryLoading ? 'Generating...' : 'AI Summary'}
        </button>
      </div>
      {summary && (
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-semibold">AI Patient Summary</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{summary.summary}</p>
          <pre className="mt-2 text-xs text-slate-500">{JSON.stringify(summary.sections || {}, null, 2)}</pre>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-semibold">Demographics</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">DOB: {patient.dob || '-'}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">Gender: {patient.gender || '-'}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">Phone: {patient.phone || '-'}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">Email: {patient.email || '-'}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-semibold">Medical Timeline</h3>
          <MedicalTimeline patientId={patient.id} />
        </div>
      </div>
      <div className="flex gap-2">
        <Link to="/appointments" className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm dark:border-slate-800">Book Appointment</Link>
        <Link to="/prescriptions" className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm dark:border-slate-800">New Prescription</Link>
      </div>
    </div>
  )
}

function MedicalTimeline({ patientId }) {
  const [records, setRecords] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => {
    api.get(`/patients/${patientId}/medical-records`).then(({ data }) => { setRecords(data); setLoading(false) }).catch(() => setLoading(false))
  }, [patientId])
  if (loading) return <p className="text-sm text-slate-500">Loading timeline...</p>
  if (!records.length) return <p className="text-sm text-slate-500">No records yet.</p>
  return (
    <div className="space-y-3">
      {records.map((record) => (
        <div key={record.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
          <p className="font-medium">{record.diagnosis || 'Visit'}</p>
          <p className="text-slate-500">{record.visit_date}</p>
          <p className="text-slate-600 dark:text-slate-300">{record.notes}</p>
        </div>
      ))}
    </div>
  )
}
