// Lightweight fetch wrappers for the medical API
import type { AuthUser } from './store'

async function handle<T>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || ''
  const data = ct.includes('json') ? await res.json() : null
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || `Request failed (${res.status})`
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg))
  }
  return data as T
}

export const api = {
  async me(): Promise<{ user: AuthUser | null }> {
    return handle(await fetch('/api/auth/me', { cache: 'no-store' }))
  },
  async login(email: string, password: string) {
    return handle<AuthUser>(
      await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
    )
  },
  async register(payload: Record<string, unknown>) {
    return handle<AuthUser>(
      await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    )
  },
  async logout() {
    return handle(await fetch('/api/auth/logout', { method: 'POST' }))
  },
  async getDoctors(params: Record<string, string> = {}) {
    const qs = new URLSearchParams(params).toString()
    return handle<{ doctors: DoctorSummary[] }>(await fetch(`/api/doctors${qs ? '?' + qs : ''}`, { cache: 'no-store' }))
  },
  async getDoctor(id: string) {
    return handle<{ doctor: DoctorDetail }>(await fetch(`/api/doctors/${id}`, { cache: 'no-store' }))
  },
  async getAvailability(doctorId: string, month?: string) {
    const qs = month ? `?month=${month}` : ''
    return handle<{ availability: AvailabilityDay[] }>(await fetch(`/api/doctors/${doctorId}/availability${qs}`, { cache: 'no-store' }))
  },
  async getServices() {
    return handle<{ services: Service[] }>(await fetch('/api/services', { cache: 'no-store' }))
  },
  async getAppointments(scope: 'patient' | 'doctor' | 'all', status?: string) {
    const qs = new URLSearchParams({ scope, ...(status ? { status } : {}) }).toString()
    return handle<{ appointments: Appointment[] }>(await fetch(`/api/appointments?${qs}`, { cache: 'no-store' }))
  },
  async bookAppointment(payload: {
    doctorId: string
    serviceId: string
    date: string
    timeSlot: string
    consultationType: 'online' | 'clinic'
    reason?: string
  }) {
    return handle<{ appointment: Appointment }>(
      await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    )
  },
  async updateAppointment(id: string, payload: Record<string, unknown>) {
    return handle<{ appointment: Appointment }>(
      await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    )
  },
  async getPriorityRequests(scope: 'patient' | 'doctor' | 'all') {
    return handle<{ requests: PriorityRequest[] }>(await fetch(`/api/priority-requests?scope=${scope}`, { cache: 'no-store' }))
  },
  async createPriorityRequest(payload: {
    doctorId: string
    reason: string
    preferredDate: string
    preferredTime: string
    urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  }) {
    return handle<{ request: PriorityRequest }>(
      await fetch('/api/priority-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    )
  },
  async updatePriorityRequest(id: string, action: 'approve' | 'reject' | 'reschedule', doctorNote?: string) {
    return handle<{ request: PriorityRequest }>(
      await fetch('/api/priority-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, doctorNote }),
      })
    )
  },
  async createReview(payload: { doctorId: string; appointmentId?: string; rating: number; comment?: string }) {
    return handle<{ review: Review }>(
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    )
  },
  async getNotifications() {
    return handle<{ notifications: Notification[] }>(await fetch('/api/notifications', { cache: 'no-store' }))
  },
  async markNotificationRead(id?: string, all = false) {
    return handle(await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(all ? { action: 'readAll' } : { action: 'read', id }),
    }))
  },
  async getAdminStats() {
    return handle<AdminStats>(await fetch('/api/admin/stats', { cache: 'no-store' }))
  },
  async getProfile() {
    return handle<{ user: ProfileUser }>(await fetch('/api/profile', { cache: 'no-store' }))
  },
  async updateProfile(payload: Record<string, unknown>) {
    return handle<{ ok: boolean }>(await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }))
  },
  async getAdminUsers(role: string = 'all', search: string = '') {
    const qs = new URLSearchParams({ role, search }).toString()
    return handle<{ users: AdminUser[] }>(await fetch(`/api/admin/users?${qs}`, { cache: 'no-store' }))
  },
  async toggleDoctorActive(doctorId: string, action: 'activate' | 'deactivate') {
    return handle<{ ok: boolean; active: boolean }>(await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doctorId, action }),
    }))
  },
  async getDoctorSchedule() {
    return handle<{ unavailable: UnavailableDate[] }>(await fetch('/api/doctor-schedule', { cache: 'no-store' }))
  },
  async toggleUnavailableDate(date: string, action: 'add' | 'remove', reason?: string) {
    return handle<{ ok: boolean }>(await fetch('/api/doctor-schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, action, reason }),
    }))
  },
  async getAdminServices() {
    return handle<{ services: any[] }>(await fetch('/api/services?all=1', { cache: 'no-store' }))
  },
  async createService(payload: Record<string, unknown>) {
    return handle<{ service: any }>(await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }))
  },
  async updateService(id: string, payload: Record<string, unknown>) {
    return handle<{ service: any }>(await fetch(`/api/services/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }))
  },
  async deleteService(id: string) {
    return handle<{ ok: boolean; softDeleted?: boolean }>(await fetch(`/api/services/${id}`, { method: 'DELETE' }))
  },
  async getDoctorAnalytics() {
    return handle<DoctorAnalytics>(await fetch('/api/doctor-analytics', { cache: 'no-store' }))
  },
  async getPrescription(appointmentId: string) {
    const qs = new URLSearchParams({ appointmentId }).toString()
    return handle<{ prescription: Prescription | null }>(await fetch(`/api/prescriptions?${qs}`, { cache: 'no-store' }))
  },
  async savePrescription(payload: {
    appointmentId: string
    diagnosis: string
    medications: { name: string; dosage: string; frequency: string; duration: string }[]
    instructions?: string
    followUp?: string
  }) {
    return handle<{ prescription: Prescription }>(await fetch('/api/prescriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }))
  },
  async deletePrescription(id: string) {
    return handle<{ ok: boolean }>(await fetch(`/api/prescriptions/${id}`, { method: 'DELETE' }))
  },
  async getMessages(appointmentId: string) {
    const qs = new URLSearchParams({ appointmentId }).toString()
    return handle<{ messages: Message[] }>(await fetch(`/api/messages?${qs}`, { cache: 'no-store' }))
  },
  async sendMessage(appointmentId: string, content: string) {
    return handle<{ message: Message }>(await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointmentId, content }),
    }))
  },
  async getNotifPrefs() {
    return handle<{ prefs: NotificationPrefs }>(await fetch('/api/notification-preferences', { cache: 'no-store' }))
  },
  async updateNotifPrefs(payload: Partial<NotificationPrefs>) {
    return handle<{ prefs: NotificationPrefs }>(await fetch('/api/notification-preferences', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }))
  },
}

// ---------- Types ----------
export interface DoctorSummary {
  id: string
  specialty: string
  qualifications: string[]
  expertise: string[]
  experienceYears: number
  languages: string[]
  bio: string
  clinicAddress: string
  consultationFee: number
  rating: number
  totalPatients: number
  totalReviews: number
  active: boolean
  workingHours: Record<string, { start: string; end: string } | null>
  name: string
  email: string
  phone: string
  avatarUrl: string
  userId: string
  services: Service[]
}

export interface DoctorDetail extends DoctorSummary {
  certificateUrls: string[]
  reviews: ReviewItem[]
  unavailableDates: { date: string; reason?: string | null }[]
}

export interface Service {
  id: string
  name: string
  slug: string
  description: string
  icon: string
  durationMinutes: number
  consultationType: string
  category: string
  active: boolean
  doctorCount?: number
}

export interface AvailabilityDay {
  date: string
  available: boolean
  slots: string[]
  reason?: string
}

export interface Appointment {
  id: string
  appointmentNo: string
  date: string
  timeSlot: string
  consultationType: string
  status: string
  reason?: string | null
  doctorNote?: string | null
  cancelReason?: string | null
  cancelledBy?: string | null
  createdAt: string
  hasReview: boolean
  hasPrescription: boolean
  messageCount: number
  patient: { id: string; name: string; email: string; phone: string; avatarUrl?: string | null }
  doctor: { id: string; name: string; specialty: string; avatarUrl?: string | null; email: string; phone: string; clinicAddress: string }
  service: Service
}

export interface PriorityRequest {
  id: string
  patientId: string
  doctorId: string
  reason: string
  preferredDate: string
  preferredTime: string
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESCHEDULED'
  doctorNote?: string | null
  createdAt: string
  patientName: string
  patientEmail: string
  patientPhone: string
  patientAvatar?: string | null
  doctorName: string
}

export interface Review {
  id: string
  rating: number
  comment?: string | null
  createdAt: string
}

export interface ReviewItem {
  id: string
  rating: number
  comment?: string | null
  createdAt: string
  patientName: string
  patientAvatar?: string | null
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: string
  read: boolean
  meta?: string | null
  createdAt: string
}

export interface AdminStats {
  stats: {
    totalDoctors: number
    totalPatients: number
    totalAppointments: number
    todayAppointments: number
    pendingAppointments: number
    confirmedAppointments: number
    completedAppointments: number
    cancelledAppointments: number
    rejectedAppointments: number
    pendingPriorityRequests: number
    activeDoctors: number
    newPatientsThisMonth: number
    newDoctorsThisMonth: number
    completionRate: number
    totalPrescriptions: number
  }
  specialtyDistribution: { name: string; count: number }[]
  trend: { date: string; count: number }[]
  patientGrowth: { month: string; count: number }[]
  topDoctors: { id: string; name: string; specialty: string; rating: number; patients: number; avatarUrl?: string | null }[]
}

export interface ProfileUser {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string | null
  avatarUrl?: string | null
  role: string
  patient?: {
    id: string
    gender?: string | null
    age?: number | null
    address?: string | null
    bloodGroup?: string | null
    emergencyContact?: string | null
    medicalNotes?: string | null
  } | null
  doctor?: {
    id: string
    specialty: string
    bio: string
    clinicAddress: string
    consultationFee: number
    languages: string[]
    expertise: string[]
    qualifications: string[]
  } | null
}

export interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string | null
  avatarUrl?: string | null
  role: string
  createdAt: string
  doctor?: { id: string; specialty: string; active: boolean; rating: number; totalPatients: number; experienceYears: number } | null
  patient?: { id: string; age?: number | null; gender?: string | null } | null
}

export interface UnavailableDate {
  id: string
  doctorId: string
  date: string
  reason?: string | null
  createdAt: string
}

export interface DoctorAnalytics {
  weeklyTrend: { week: string; count: number }[]
  statusDistribution: { name: string; value: number; color: string }[]
  consultationTypes: { name: string; count: number }[]
  ratingTrend: { idx: string; rating: number }[]
  summary: {
    totalAppointments: number
    todaysCount: number
    uniquePatients: number
    avgRating: string
    totalReviews: number
  }
}

export interface Prescription {
  id: string
  appointmentId: string
  diagnosis: string
  medications: { name: string; dosage: string; frequency: string; duration: string }[]
  instructions?: string | null
  followUp?: string | null
  createdAt: string
  updatedAt: string
}

export interface Message {
  id: string
  content: string
  createdAt: string
  senderId: string
  isMine: boolean
  senderName: string
  senderAvatar?: string | null
  senderRole: string
}

export interface NotificationPrefs {
  id: string
  userId: string
  appointmentAlerts: boolean
  priorityAlerts: boolean
  reviewReminders: boolean
  scheduleChanges: boolean
  systemUpdates: boolean
}
