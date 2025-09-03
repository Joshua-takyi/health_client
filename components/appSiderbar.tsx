"use client"
import {
  BarChart2,
  Receipt,
  Folder,
  Wallet,
  MessagesSquare,
  Settings,
  HelpCircle,
  Menu,
  PanelTopCloseIcon,
  Users2Icon,
  LogOut,
  Bell,
  Calendar,
} from "lucide-react"
import { Home } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Button } from "./ui/button"
import { ScrollArea } from "./ui/scroll-area"
import { Label } from "./ui/label"
import { ModeToggle } from "./themeToggle"
import { useHasRole } from "@/hooks/session/useHasRole"

export default function AppSidebar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const isAdmin = useHasRole("admin")

  function handleNavigation() {
    setIsMobileMenuOpen(false)
  }

  function NavItem({
    href,
    icon: Icon,
    children,
    badge,
  }: {
    href: string
    icon: any
    children: React.ReactNode
    badge?: string
  }) {
    const isActive = pathname === href

    return (
      <Link
        href={href}
        onClick={handleNavigation}
        className={`
          flex items-center px-3 py-2 text-sm rounded-md transition-colors
          ${isActive
            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium'
            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#1F1F23]'
          }
        `}
        aria-current={isActive ? "page" : undefined}
      >
        <Icon className="h-4 w-4 mr-3 flex-shrink-0" />
        <span className="flex-1">{children}</span>
        {badge && (
          <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
            {badge}
          </span>
        )}
      </Link>
    )
  }

  function NavSection({ title, children }: { title: string; children: React.ReactNode }) {
    return (
      <div>
        <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {title}
        </div>
        <div className="space-y-1">
          {children}
        </div>
      </div>
    )
  }

  return (
    <>
      <Button
        type="button"
        className="lg:hidden fixed top-4 left-4 z-[70] p-2 rounded-lg bg-white dark:bg-[#0F0F12] shadow-md"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
      >
        {isMobileMenuOpen ? (
          <PanelTopCloseIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        ) : (
          <Menu className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        )}
      </Button>

      <nav
        className={`
          fixed inset-y-0 left-0 z-[70] w-64 bg-white dark:bg-[#0F0F12] transform transition-transform duration-200 ease-in-out
          lg:translate-x-0 lg:static lg:w-64 border-r border-gray-200 dark:border-[#1F1F23]
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        aria-label="Main navigation"
      >
        <div className="h-full flex flex-col">
          <div className="h-16 px-6 flex items-center border-b border-gray-200 dark:border-[#1F1F23]">
            <Link
              href="/dashboard"
              className="flex items-center gap-3"
              onClick={handleNavigation}
            >
              <Image
                src="https://kokonutui.com/logo.svg"
                alt="KokonutUI Logo"
                width={32}
                height={32}
                className="flex-shrink-0 hidden dark:block"
              />
              <Image
                src="https://kokonutui.com/logo-black.svg"
                alt="KokonutUI Logo"
                width={32}
                height={32}
                className="flex-shrink-0 block dark:hidden"
              />
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                KokonutUI
              </span>
            </Link>
          </div>

          <ScrollArea className="flex-1 py-4 px-4">
            <div className="space-y-6 pb-4">
              <NavSection title="Overview">
                <NavItem href="/dashboard" icon={Home}>
                  Dashboard
                </NavItem>
                {isAdmin && (
                  <NavItem href="/analytics" icon={BarChart2}>
                    Analytics
                  </NavItem>
                )}
              </NavSection>

              <NavSection title="Patients">
                <NavItem href="/patients" icon={Users2Icon}>
                  All Patients
                </NavItem>
                <NavItem href="/appointments" icon={Calendar}>
                  Appointments
                </NavItem>
              </NavSection>

              {isAdmin && (
                <NavSection title="Staff">
                  <NavItem href="/staff" icon={Folder}>
                    All Staff
                  </NavItem>
                  <NavItem href="/schedules" icon={Calendar}>
                    Schedules
                  </NavItem>
                </NavSection>
              )}

              {isAdmin && (
                <NavSection title="Finance">
                  <NavItem href="/transactions" icon={Wallet}>
                    Transactions
                  </NavItem>
                  <NavItem href="/invoices" icon={Receipt}>
                    Invoices
                  </NavItem>
                </NavSection>
              )}

              <NavSection title="Communication">
                <NavItem href="/messages" icon={MessagesSquare} badge="3">
                  Messages
                </NavItem>
                <NavItem href="/notifications" icon={Bell} badge="12">
                  Notifications
                </NavItem>
              </NavSection>
            </div>
          </ScrollArea>

          <div className="px-4 py-4 border-t border-gray-200 dark:border-[#1F1F23]">
            <div className="flex items-center gap-4 my-3 p-2 rounded-md">
              <Label>Theme</Label>
              <ModeToggle />
            </div>
            <div className="space-y-1">
              <NavItem href="/settings" icon={Settings}>
                Settings
              </NavItem>
              <NavItem href="/help" icon={HelpCircle}>
                Help & Support
              </NavItem>
              <NavItem href="/logout" icon={LogOut}>
                Logout
              </NavItem>
            </div>
          </div>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[65] lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  )
}
