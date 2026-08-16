import React from 'react'
import api from '../services/api'

export default function BillingPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Billing</h2>
        <CreateInvoiceButton />
      </div>
      <InvoiceTable />
    </div>
  )
}

function CreateInvoiceButton() {
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState({ patient_id: '', invoice_number: '', tax_amount: 0, due_at: '', items: [] })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/billing/invoices', {
        ...form,
        due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
      })
      setOpen(false)
      setForm({ patient_id: '', invoice_number: '', tax_amount: 0, due_at: '', items: [] })
      window.dispatchEvent(new Event('billing:refresh'))
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={() => setOpen(true)} className="rounded-xl bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700">New Invoice</button>
      {open && (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold">New Invoice</h3>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Patient ID</span>
              <input value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Invoice number</span>
              <input value={form.invoice_number} onChange={(e) => setForm({ ...form, invoice_number: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Tax amount</span>
              <input type="number" step="0.01" value={form.tax_amount} onChange={(e) => setForm({ ...form, tax_amount: parseFloat(e.target.value || 0) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-600">Due at</span>
              <input type="datetime-local" value={form.due_at} onChange={(e) => setForm({ ...form, due_at: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            </label>
          </div>
          <div className="flex gap-2">
            <button disabled={loading} type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{loading ? 'Saving...' : 'Create Invoice'}</button>
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-800">Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}

function InvoiceTable() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const load = () => {
    setLoading(true)
    api.get('/billing/invoices').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }

  React.useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener('billing:refresh', handler)
    return () => window.removeEventListener('billing:refresh', handler)
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading invoices...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No invoices yet.</p>

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">Invoice</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Total</th>
            <th className="px-4 py-3 text-left">Items</th>
          </tr>
        </thead>
        <tbody>
          {items.map((invoice) => (
            <tr key={invoice.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{invoice.invoice_number}</td>
              <td className="px-4 py-3">{invoice.status}</td>
              <td className="px-4 py-3">{invoice.total_amount}</td>
              <td className="px-4 py-3">{invoice.items?.length || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
