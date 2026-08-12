import React from 'react'
import { Users, CalendarCheck, ClipboardList, Wallet, Package, AlertCircle } from 'lucide-react'

const KPIs = [
  { label: 'Total Patients', value: '1,284', icon: Users, delta: '+3.1%' },
  { label: "Today's Appointments", value: '18', icon: CalendarCheck, delta: '92% attended' },
  { label: 'Pending Appointments', value: '7', icon: ClipboardList, delta: 'Next 2 hours' },
  { label: 'Revenue (MTD)', value: '$84,200', icon: Wallet, delta: '+6.4%' },
  { label: 'Low Stock Items', value: '3', icon: Package, delta: 'Reorder soon' },
  { label: 'Expiring Medicines', value: '2', icon: AlertCircle, delta: 'This week' },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <p className="text-sm text-slate-500">Clinical operations overview</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {KPIs.map((item) => (
          <div key={item.label} className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{item.label}</p>
                <p className="mt-1 text-2xl font-semibold">{item.value}</p>
                <p className="mt-1 text-xs text-emerald-700">{item.delta}</p>
              </div>
              <item.icon className="h-10 w-10 text-emerald-600" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-semibold">Appointments</h3>
          <p className="mt-2 text-sm text-slate-500">Calendar, queue, and status summary will appear here.</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-semibold">Revenue</h3>
          <p className="mt-2 text-sm text-slate-500">Revenue analytics will appear here.</p>
        </div>
      </div>
    </div>
  )
}
