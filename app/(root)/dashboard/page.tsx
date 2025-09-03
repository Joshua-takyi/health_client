"use client"

import { useRoleAuthorization } from "@/hooks/session/useRoleAuthorization"
import { RoleGate } from "@/components/auth/RoleGate"
import { useHasRole } from "@/hooks/session/useHasRole"
import { useRouter } from "next/navigation"
import useAuth from "@/hooks/session/useAuth"

export default function Dashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  // Alternative: use role authorization hook directly
  // useRoleAuthorization({ allowedRoles: ["admin", "staff", "patient"] })

  // Check specific roles
  const isAdmin = useHasRole("admin")
  const isStaff = useHasRole("staff")
  const isPatient = useHasRole("patient")

  if (isLoading) {
    return <div>Loading dashboard...</div>
  }

  if (!user) {
    return <div>Access denied. Please sign in.</div>
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <p>Welcome, {user.email}!</p>
      <p>Your role: {user.role}</p>
      <p>Your Id: {user.user_id}</p>

      {/* Role-specific content using RoleGate */}
      <RoleGate allowedRoles={["admin"]}>
        <div className="mt-4 p-4 bg-red-100 rounded">
          <h2 className="text-xl font-semibold">Admin Panel</h2>
          <p>Only admins can see this content.</p>
        </div>
      </RoleGate>

      <RoleGate allowedRoles={["staff"]}>
        <div className="mt-4 p-4 bg-blue-100 rounded">
          <h2 className="text-xl font-semibold">Staff Panel</h2>
          <p>Only staff can see this content.</p>
        </div>
      </RoleGate>

      <RoleGate allowedRoles={["patient"]}>
        <div className="mt-4 p-4 bg-green-100 rounded">
          <h2 className="text-xl font-semibold">Patient Panel</h2>
          <p>Only patients can see this content.</p>
        </div>
      </RoleGate>

      {/* Conditional rendering based on role */}
      <div className="mt-4">
        {isAdmin && (
          <button
            className="bg-red-500 text-white px-4 py-2 rounded"
            onClick={() => router.push("/admin")}
          >
            Admin Dashboard
          </button>
        )}

        {isStaff && (
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded ml-2"
            onClick={() => router.push("/staff")}
          >
            Staff Dashboard
          </button>
        )}

        {isPatient && (
          <button
            className="bg-green-500 text-white px-4 py-2 rounded ml-2"
            onClick={() => router.push("/patient")}
          >
            Patient Dashboard
          </button>
        )}
      </div>
    </div>
  )
}
