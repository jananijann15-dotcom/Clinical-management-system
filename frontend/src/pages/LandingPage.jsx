import React, { useState } from 'react'
import { useAuth } from '../features/auth/auth-context'
import { useNavigate } from 'react-router-dom'
import { Stethoscope, CalendarCheck, ClipboardList, Pill, Wallet, BarChart3, Bot, ShieldCheck, LockKeyhole, ArrowRight, Menu } from 'lucide-react'

const FEATURES = [
  {
    title: 'Patient Management',
    description: 'Register, update, and search patients with full history tracking, demographics, and contact records.',
    icon: Stethoscope,
  },
  {
    title: 'Appointments',
    description: 'Schedule appointments, prevent double bookings, and manage status transitions with an auditable workflow.',
    icon: CalendarCheck,
  },
  {
    title: 'Prescriptions',
    description: 'Create prescriptions with itemized medicines, dosage instructions, and physician assignment.',
    icon: ClipboardList,
  },
  {
    title: 'Pharmacy & Inventory',
    description: 'Track medicines, suppliers, batch inventory, expiry, reorder levels, and stock movements.',
    icon: Pill,
  },
  {
    title: 'Billing & Payments',
    description: 'Generate invoices, itemize charges, apply tax, and record payments with clear audit trails.',
    icon: Wallet,
  },
  {
    title: 'Reports & Analytics',
    description: 'Review patient counts, revenue, and appointment throughput from consolidated operational reports.',
    icon: BarChart3,
  },
  {
    title: 'AI Assistant',
    description: 'Get clinical operations support with a Groq-powered assistant embedded directly in the workflow.',
    icon: Bot,
  },
  {
    title: 'Security & Access Control',
    description: 'Role-based access, structured logging, request tracing, and security headers for safer operations.',
    icon: ShieldCheck,
  },
]

export default function LandingPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@henvora.local')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login({ email, password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen bg-[var(--henvora-bg)] text-[var(--henvora-text)]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-5 w-5 text-emerald-700" />
            <span className="text-lg font-semibold text-emerald-700">Henvora</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="#signin" className="hidden sm:inline-flex rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
              Sign in
            </a>
            <button className="sm:hidden rounded-xl border border-slate-200 p-2 dark:border-slate-800" onClick={() => setMenuOpen((v) => !v)}>
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white/90 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/90 sm:hidden">
            <a href="#signin" className="block rounded-xl bg-emerald-700 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-800">
              Sign in
            </a>
          </div>
        )}
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-200">
              Clinical Management System
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
              Clinical management that stays out of your way
            </h1>
            <p className="mt-4 text-lg text-slate-500">
              Patients, appointments, pharmacy, billing, and AI assistance in one secure workspace.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <a href="#signin" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800">
                Get started <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#features" className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800">
                Explore features
              </a>
            </div>
          </div>

          <div id="features" className="mt-24 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="signin" className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-semibold text-emerald-700">Sign in to Henvora</h2>
            <p className="mt-1 text-sm text-slate-500">Use your workspace credentials to continue.</p>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block text-sm">
                <span className="mb-1 block text-slate-600">Email</span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-slate-600">Password</span>
                <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800" />
              </label>
              <button disabled={loading} type="submit" className="w-full rounded-xl bg-emerald-700 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
              <p className="text-xs text-slate-500">Demo: admin@henvora.local / admin123</p>
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-xs text-slate-500">Henvora Clinical Management System</div>
      </footer>
    </div>
  )
}
