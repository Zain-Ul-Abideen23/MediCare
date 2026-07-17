'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ViewName =
  | 'home'
  | 'services'
  | 'doctors'
  | 'how-it-works'
  | 'reviews'
  | 'faq'
  | 'patient-dashboard'
  | 'doctor-dashboard'
  | 'admin-dashboard'

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string | null
  avatarUrl?: string | null
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN'
  doctorId?: string | null
  doctorActive?: boolean | null
  patientId?: string | null
  patient?: unknown
  doctor?: { id: string; specialty: string; active: boolean } | null
}

interface AppState {
  // routing (SPA)
  view: ViewName
  setView: (v: ViewName) => void
  goHome: () => void

  // auth
  user: AuthUser | null
  setUser: (u: AuthUser | null) => void
  logout: () => void

  // modals
  authModalOpen: boolean
  authModalTab: 'login' | 'register'
  openAuth: (tab?: 'login' | 'register') => void
  closeAuth: () => void

  doctorProfileId: string | null
  openDoctorProfile: (id: string) => void
  closeDoctorProfile: () => void

  bookingDoctorId: string | null
  bookingServiceId?: string | null
  openBooking: (doctorId: string, serviceId?: string) => void
  closeBooking: () => void

  // theme
  theme: 'light' | 'dark'
  toggleTheme: () => void
  setTheme: (t: 'light' | 'dark') => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      view: 'home',
      setView: (v) => set({ view: v }),
      goHome: () => set({ view: 'home' }),

      user: null,
      setUser: (u) => set({ user: u }),
      logout: () => {
        set({ user: null, view: 'home' })
        fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
      },

      authModalOpen: false,
      authModalTab: 'login',
      openAuth: (tab = 'login') => set({ authModalOpen: true, authModalTab: tab }),
      closeAuth: () => set({ authModalOpen: false }),

      doctorProfileId: null,
      openDoctorProfile: (id) => set({ doctorProfileId: id }),
      closeDoctorProfile: () => set({ doctorProfileId: null }),

      bookingDoctorId: null,
      bookingServiceId: null,
      openBooking: (doctorId, serviceId) => set({ bookingDoctorId: doctorId, bookingServiceId: serviceId || null }),
      closeBooking: () => set({ bookingDoctorId: null, bookingServiceId: null }),

      theme: 'light',
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        set({ theme: next })
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', next === 'dark')
        }
      },
      setTheme: (t) => {
        set({ theme: t })
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', t === 'dark')
        }
      },
    }),
    {
      name: 'medicare-app-store',
      partialize: (s) => ({ theme: s.theme }),
    }
  )
)
