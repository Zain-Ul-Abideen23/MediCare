'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
import { Navbar } from '@/components/shared/navbar'
import { Footer } from '@/components/shared/footer'
import { AuthModal } from '@/components/modals/auth-modal'
import { DoctorProfileModal } from '@/components/modals/doctor-profile-modal'
import { BookingModal } from '@/components/modals/booking-modal'
import { PageTransition } from '@/components/shared/page-transition'

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
})

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={qc}>
      <AppShell>{children}</AppShell>
    </QueryClientProvider>
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const { user, setUser } = useAppStore()
  const [booted, setBooted] = useState(false)
  const pathname = usePathname()

  // Bootstrap current user
  useEffect(() => {
    let active = true
    api
      .me()
      .then((r) => {
        if (!active) return
        if (r.user) setUser(r.user as any)
      })
      .catch(() => {})
      .finally(() => setBooted(true))
    return () => {
      active = false
    }
  }, [setUser])

  if (!booted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading MediCare…</p>
        </div>
      </div>
    )
  }

  // Dashboard routes are full-screen (no footer)
  const isDashboard = pathname?.startsWith('/dashboard')

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      {!isDashboard && <Footer />}

      {/* Global modals */}
      <AuthModal />
      <DoctorProfileModal />
      <BookingModal />
    </div>
  )
}
