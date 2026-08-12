import React from 'react'
import api from '../services/api'

export default function InventoryPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Inventory</h2>
      <InventoryTable />
    </div>
  )
}

function InventoryTable() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  const load = () => {
    setLoading(true)
    api.get('/pharmacy/inventory').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }

  React.useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener('inventory:refresh', handler)
    return () => window.removeEventListener('inventory:refresh', handler)
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading inventory...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No inventory items yet.</p>

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">Batch</th>
            <th className="px-4 py-3 text-left">Quantity</th>
            <th className="px-4 py-3 text-left">Expiry</th>
            <th className="px-4 py-3 text-left">Reorder</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{item.batch_number || '-'}</td>
              <td className="px-4 py-3">{item.quantity}</td>
              <td className="px-4 py-3">{item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '-'}</td>
              <td className="px-4 py-3">{item.reorder_level ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
