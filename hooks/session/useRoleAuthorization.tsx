"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import useAuth from "./useAuth"

interface UseRoleAuthorizationOptions {
  allowedRoles?: string[]
  redirectTo?: string
}

export function useRoleAuthorization(options?: UseRoleAuthorizationOptions) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  const { allowedRoles = [], redirectTo = "/unauthorized" } = options || {}

  useEffect(() => {
    if (!isLoading && user) {
      // If no specific roles are required, user is authorized
      if (allowedRoles.length === 0) return

      // Check if user's role is in the allowed roles
      if (!allowedRoles.includes(user.role)) {
        router.push(redirectTo)
      }
    }
  }, [user, isLoading, allowedRoles, redirectTo, router])

  return { user, isLoading }
}
