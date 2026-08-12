import React, { useMemo } from 'react'
import { useAuth } from '../../features/auth/auth-context'

export default function PermissionGuard({ children, require: requiredPermissions, fallback = null }) {
  const { user } = useAuth()

  const required = useMemo(() => {
    if (!requiredPermissions) return []
    return Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions]
  }, [requiredPermissions])

  if (!user || required.length === 0) {
    return fallback
  }

  const userPermissions = useMemo(() => {
    if (!user || typeof user !== 'object') return []
    const raw = user.permissions
    return Array.isArray(raw) ? raw : []
  }, [user])

  const hasPermission = required.some((permission) => userPermissions.includes(permission))

  if (!hasPermission) {
    return fallback
  }

  return children
}
