import React, { useContext } from 'react'
import { useAuth } from '../../features/auth/auth-context'

export default function RoleGuard({ children, allowedRoles = [], fallback = null }) {
  const { user } = useAuth()

  if (!user || !Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return fallback
  }

  if (!allowedRoles.includes(user.role)) {
    return fallback
  }

  return children
}
