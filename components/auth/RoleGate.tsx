"use client"

import { useHasRole } from "@/hooks/session/useHasRole"
import { ReactNode } from "react"

interface RoleGateProps {
  allowedRoles?: string[]
  children: ReactNode
  fallback?: ReactNode
}

export function RoleGate({
  allowedRoles = [],
  children,
  fallback = null
}: RoleGateProps) {
  // Use the simpler hook that checks role without causing redirects
  const hasRole = useHasRole(allowedRoles)

  // If the user doesn't have the required role, show the fallback (or nothing)
  // This prevents the gate itself from triggering a redirect, avoiding loops
  if (!hasRole) {
    return <>{fallback}</>
  }

  return <>{children}</>
}