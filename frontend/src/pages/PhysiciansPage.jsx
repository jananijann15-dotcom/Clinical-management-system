import React from 'react'
import api from '../services/api'

export default function PhysiciansPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Physicians</h2>
      <PhysicianList />
    </div>
  )
}

function PhysicianList() {
  const [items, setItems] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState('')

  React.useEffect(() => {
    api.get('/physicians').then(({ data }) => { setItems(data); setLoading(false) }).catch((err) => { setError(err.message); setLoading(false) })
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Loading physicians...</p>
  if (error) return <p className="text-sm text-red-600">{error}</p>
  if (!items.length) return <p className="text-sm text-slate-500">No physicians found.</p>

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            <th className="px-4 py-3 text-left">Name</th>
            <th className="px-4 py-3 text-left">Email</th>
            <th className="px-4 py-3 text-left">Role</th>
            <th className="px-4 py-3 text-left">Profile</th>
          </tr>
        </thead>
        <tbody>
          {items.map((user) => (
            <tr key={user.id} className="border-t border-slate-200 dark:border-slate-800">
              <td className="px-4 py-3">{user.full_name || '-'}</td>
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3">{user.role?.name || user.role || '-'}</td>
              <td className="px-4 py-3">
                <ProfileSummary user={user} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ProfileSummary({ user }) {
  const profile = user.physician_profile
  if (!profile) return <span className="text-xs text-slate-500">No profile</span>
  return (
    <div className="text-xs text-slate-600">
      <div>{profile.specialty || 'General'}</div>
      <div>{profile.department || ''}</div>
    </div>
  )
}
