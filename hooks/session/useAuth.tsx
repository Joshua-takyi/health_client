// hooks/session/useAuth.tsx
"use client"

import { useAppContext } from "@/context/appContext"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface User {
  role: string
  email: string
  user_id: string
}

interface UseAuthReturn {
  user: User | null
  isLoading: boolean
  error: Error | null
}

export default function useAuth(): UseAuthReturn {
  const { api, user: contextUser, setUser } = useAppContext()
  const router = useRouter()

  const { data, error, isLoading } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      try {
        const res = await api.get("/profile")
        if (!res.data) {
          throw new Error("Session error")
        }
        return res.data.user as User
      } catch (err) {
        throw new Error("Failed to fetch user session")
      }
    },
    enabled: !contextUser,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  useEffect(() => {
    if (data) {
      setUser(data);
    }
  }, [data, setUser]);

  useEffect(() => {
    if (error && !isLoading) {
      setUser(null);
      router.push("/auth/signin")
    }
  }, [error, isLoading, router, setUser])

  const user = contextUser || data || null;

  return {
    user,
    isLoading,
    error,
  }
}
