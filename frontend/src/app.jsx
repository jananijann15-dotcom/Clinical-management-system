import React from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './features/auth/auth-context'
import { ToastProvider } from './components/ui/Toast'
import AppShell from './components/layout/AppShell'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import PatientsPage from './pages/PatientsPage'
import PatientDetailPage from './pages/PatientDetailPage'
import AppointmentsPage from './pages/AppointmentsPage'
import PhysiciansPage from './pages/PhysiciansPage'
import PrescriptionsPage from './pages/PrescriptionsPage'
import PharmacyPage from './pages/PharmacyPage'
import InventoryPage from './pages/InventoryPage'
import BillingPage from './pages/BillingPage'
import ReportsPage from './pages/ReportsPage'
import AiAssistantPage from './pages/AiAssistantPage'
import SettingsPage from './pages/SettingsPage'

export function AppProvider() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="patients" element={<PatientsPage />} />
              <Route path="patients/:id" element={<PatientDetailPage />} />
              <Route path="physicians" element={<PhysiciansPage />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="prescriptions" element={<PrescriptionsPage />} />
              <Route path="pharmacy" element={<PharmacyPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="billing" element={<BillingPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="ai" element={<AiAssistantPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}

function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-6 text-sm text-slate-500">Loading...</div>
  if (!user) return <Navigate to="/" replace />
  return <Outlet />
}
