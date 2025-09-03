"use client"

import { useRoleAuthorization } from "@/hooks/session/useRoleAuthorization"
import { ComponentType } from "react"

interface WithRoleProtectionOptions {
  allowedRoles?: string[]
  redirectTo?: string
}

export function withRoleProtection<P extends object>(
  WrappedComponent: ComponentType<P>,
  options?: WithRoleProtectionOptions
) {
  return function WithRoleProtectionComponent(props: P) {
    const { isLoading } = useRoleAuthorization({
      allowedRoles: options?.allowedRoles,
      redirectTo: options?.redirectTo
    })

    // Show loading state while checking authorization
    if (isLoading) {
      return <div>Loading...</div>
    }

    return <WrappedComponent {...props} />
  }
}