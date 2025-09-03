"use client"

import useAuth from "./useAuth"


export function useHasRole(roles: string | string[]) {
  const { user, isLoading } = useAuth()

  if (isLoading || !user) {
    return false
  }

  const rolesArray = Array.isArray(roles) ? roles : [roles]
  return rolesArray.includes(user.role)
}
