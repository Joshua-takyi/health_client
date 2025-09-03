"use client"

import { useApi } from "./usePatient"
import { useMutation, useQuery } from "@tanstack/react-query"


export type StaffType = {
  first_name?: string
  last_name?: string
  email?: string
  password: string
  role?: string
}
export function useCreateStaff() {
  const { api, handleApiError, queryClient } = useApi()
  return useMutation({
    mutationKey: ["createStaffMemeber"],
    mutationFn: async (data: StaffType) => {
      try {

        const res = await api.post("/createUser", data)
        if (!res.data) {
          throw new Error("failed to create user")
        }
        return res.data
      } catch (error) {
        handleApiError(error)
      }
    }, onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff"] })
    }
  })
}




export function useStaffMembers({ limit, offset }: { limit: string; offset: string }) {
  const { api, handleApiError } = useApi()
  return useQuery({
    queryKey: ["staffMembers", limit, offset], // include params
    queryFn: async () => {
      try {
        const res = await api.get(`/users?limit=${limit}&offset=${offset}`)
        if (!res.data) {
          throw new Error("failed to get staff users from the backend")
        }
        return res.data || []
      } catch (error) {
        handleApiError(error)
        throw error // rethrow so React Query knows it failed
      }
    },
  })
}
