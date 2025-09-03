"use client"

import { useAppContext } from "@/context/appContext"
import { useMutation } from "@tanstack/react-query"


interface SignInUserProps {
  email: string,
  password: string
}

export function useSignIn() {
  const { api, setCsrfToken } = useAppContext()

  return useMutation({
    mutationKey: ["signin"],
    mutationFn: async ({ email, password }: SignInUserProps) => {
      const res = await api.post("/signin", { email, password })
      if (!res.data) {
        throw new Error("failed to sign in")
      }

      // The sign-in response includes the CSRF token, so we set it in our manager.
      // This prevents the next mutation from needing to fetch it separately.
      if (res.data.csrf_token) {
        setCsrfToken(res.data.csrf_token)
      }

      return res.data
    }
  })
}
