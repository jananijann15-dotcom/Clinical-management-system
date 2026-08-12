import React, { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { Bell, Search, Sun, Moon, User, Bot, LayoutDashboard, Users, Stethoscope, CalendarCheck, ClipboardList, Pill, Package, Wallet, BarChart3, Settings } from 'lucide-react'

const NAV = [
  { title: 'Overview', items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }] },
  {
    title: 'Clinical',
    items: [
      { label: 'Patients', to: '/dashboard/patients', icon: Users },
      { label: 'Physicians', to: '/dashboard/physicians', icon: Stethoscope },
      { label: 'Appointments', to: '/dashboard/appointments', icon: CalendarCheck },
      { label: 'Prescriptions', to: '/dashboard/prescriptions', icon: ClipboardList },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Pharmacy', to: '/dashboard/pharmacy', icon: Pill },
      { label: 'Inventory', to: '/dashboard/inventory', icon: Package },
      { label: 'Billing', to: '/dashboard/billing', icon: Wallet },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'AI Assistant', to: '/dashboard/ai', icon: Bot },
      { label: 'Reports', to: '/dashboard/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    ],
  },
]

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const [dark, setDark] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const toggleTheme = () => {
    setDark((value) => !value)
    document.documentElement.classList.toggle('dark', !dark)
  }

  return (
    <div className="min-h-screen bg-[var(--henvora-bg)] text-[var(--henvora-text)]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white/80 backdrop-blur-xl transition-all ${collapsed ? 'w-16' : 'w-64'} dark:border-slate-800 dark:bg-slate-900/80`}>
        <div className="flex h-16 items-center px-4 text-lg font-semibold text-emerald-700 dark:text-emerald-200">
          {!collapsed && <span>Henvora</span>}
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-6">
          {NAV.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed && <p className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{group.title}</p>}
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      [
                        'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                        isActive ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                      ].join(' ')
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {!collapsed && item.label}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>
        <button onClick={() => setCollapsed((v) => !v)} className="m-3 rounded-xl border border-slate-200 p-2 text-xs dark:border-slate-800">{collapsed ? 'Expand' : 'Collapse'}</button>
      </aside>

      <div className={`transition-[margin] ${collapsed ? 'ml-16' : 'ml-64'}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/70 px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex items-center gap-3">
            <button onClick={() => setSearchOpen((v) => !v)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-500 dark:border-slate-800">
              <Search className="h-4 w-4" />
              <span>Search...</span>
              <kbd className="rounded-lg border border-slate-300 px-1.5 py-0.5 text-xs text-slate-500 dark:border-slate-700">/</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <a href="/ai" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800">
              <Bot className="h-4 w-4" />
              AI
            </a>
            <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm dark:border-slate-800">
              <User className="h-4 w-4" />
              Profile
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-6">
          <Outlet />
        </main>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <input autoFocus placeholder="Search patients, appointments, medicines..." className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
            <p className="mt-2 text-xs text-slate-500">Global search respects your permissions.</p>
          </div>
        </div>
      )}
    </div>
  )
}
