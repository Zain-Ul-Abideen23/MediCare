'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Calendar, Clock, CheckCircle2, XCircle, CalendarX, Plus, User, Phone,
  MapPin, Stethoscope, Zap, Star, Loader2, Video, ChevronRight, Save,
  Mail, Droplet, Shield, Heart, Pencil, FileText, MessageSquare,
} from 'lucide-react'
import { api, type Appointment, type PriorityRequest } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PrescriptionDialog } from '@/components/modals/prescription-dialog'
import { MessageDialog } from '@/components/modals/message-dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge, UrgencyBadge } from '@/components/shared/badges'
import { Stars } from '@/components/shared/stars'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { ProfileTab } from './profile-tab'

export function PatientDashboard() {
  const { user, openDoctorProfile } = useAppStore()
  const router = useRouter()
  const qc = useQueryClient()
  const [tab, setTab] = useState('upcoming')

  const { data: apptData } = useQuery({
    queryKey: ['appointments', 'patient', 'all'],
    queryFn: () => api.getAppointments('patient', 'all'),
  })
  const appts = apptData?.appointments ?? []

  const { data: prData } = useQuery({
    queryKey: ['priority-requests', 'patient'],
    queryFn: () => api.getPriorityRequests('patient'),
  })
  const prs = prData?.requests ?? []

  const upcoming = appts.filter((a) => ['PENDING', 'CONFIRMED'].includes(a.status))
  const past = appts.filter((a) => ['COMPLETED'].includes(a.status))
  const cancelled = appts.filter((a) => ['CANCELLED', 'REJECTED'].includes(a.status))

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return
    try {
      await api.updateAppointment(id, { action: 'cancel', cancelReason: 'Cancelled by patient' })
      toast.success('Appointment cancelled')
      qc.invalidateQueries({ queryKey: ['appointments'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    }
  }

  const totalAppts = appts.length
  const completedCount = past.length
  const upcomingCount = upcoming.length

  return (
    <div className="min-h-screen bg-gradient-to-b from-accent/20 to-transparent pb-16">
      {/* Header banner */}
      <div className="relative overflow-hidden gradient-medical px-4 pb-10 pt-10 text-white sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent" />
        {/* decorative shapes */}
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <button onClick={() => router.push('/')} className="mb-4 inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors cursor-pointer">
            ← Back to home
          </button>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar src={user?.avatarUrl} name={`${user?.firstName} ${user?.lastName}`} size={72} className="border-4 border-white/30 shadow-lg" />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold sm:text-3xl">Hi, {user?.firstName} 👋</h1>
              <p className="text-white/80 text-sm flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {user?.email}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard icon={Calendar} label="Total" value={totalAppts} />
            <StatCard icon={Clock} label="Upcoming" value={upcomingCount} />
            <StatCard icon={CheckCircle2} label="Completed" value={completedCount} />
            <StatCard icon={Zap} label="Priority" value={prs.length} />
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <ReminderBanner appointments={upcoming} />
        <Card className="border-border/60 shadow-medical">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="size-5 text-primary" /> My appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="flex w-full overflow-x-auto scrollbar-thin h-auto gap-1 rounded-xl p-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
                <TabsTrigger value="upcoming" className="text-xs sm:text-sm flex-none sm:flex-1">Upcoming ({upcoming.length})</TabsTrigger>
                <TabsTrigger value="past" className="text-xs sm:text-sm flex-none sm:flex-1">Past ({past.length})</TabsTrigger>
                <TabsTrigger value="cancelled" className="text-xs sm:text-sm flex-none sm:flex-1">Cancelled ({cancelled.length})</TabsTrigger>
                <TabsTrigger value="priority" className="text-xs sm:text-sm flex-none sm:flex-1">Priority ({prs.length})</TabsTrigger>
                <TabsTrigger value="profile" className="text-xs sm:text-sm flex-none sm:flex-1">
                  <User className="size-3.5 mr-1" />Profile
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="mt-4">
                <ApptList appts={upcoming} onCancel={handleCancel} onDoctorClick={openDoctorProfile} emptyAction={
                  <Button onClick={() => { router.push('/doctors') }} className="gradient-medical text-white gap-2 mt-3 cursor-pointer">
                    <Plus className="size-4" /> Book your first appointment
                  </Button>
                } />
              </TabsContent>
              <TabsContent value="past" className="mt-4">
                <ApptList appts={past} onDoctorClick={openDoctorProfile} reviewable />
              </TabsContent>
              <TabsContent value="cancelled" className="mt-4">
                <ApptList appts={cancelled} onDoctorClick={openDoctorProfile} />
              </TabsContent>
              <TabsContent value="priority" className="mt-4">
                <PriorityList requests={prs} />
              </TabsContent>
              <TabsContent value="profile" className="mt-4">
                <ProfileTab />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white/15 backdrop-blur p-3 transition-colors hover:bg-white/20">
      <Icon className="size-5 text-white/80" />
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="text-xs text-white/70">{label}</p>
    </div>
  )
}

function ApptList({ appts, onCancel, onDoctorClick, reviewable, emptyAction }: {
  appts: Appointment[]
  onCancel?: (id: string) => void
  onDoctorClick?: (id: string) => void
  reviewable?: boolean
  emptyAction?: React.ReactNode
}) {
  const qc = useQueryClient()
  const [reviewAppt, setReviewAppt] = useState<Appointment | null>(null)
  const [prescriptionAppt, setPrescriptionAppt] = useState<Appointment | null>(null)
  const [messageAppt, setMessageAppt] = useState<Appointment | null>(null)

  if (appts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-12 text-center">
        <CalendarX className="mx-auto size-10 text-muted-foreground/50" />
        <p className="mt-2 text-sm text-muted-foreground">No appointments here.</p>
        {emptyAction}
      </div>
    )
  }
  return (
    <>
      <div className="space-y-3">
        {appts.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-xl border bg-card p-4 transition-shadow hover:shadow-md hover:border-primary/30"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={() => onDoctorClick?.(a.doctor.id)}
                className="flex items-center gap-3 text-left group"
              >
                <Avatar src={a.doctor.avatarUrl} name={a.doctor.name} size={48} className="transition-transform group-hover:scale-105" />
                <div>
                  <p className="font-semibold group-hover:text-primary transition-colors">{a.doctor.name}</p>
                  <p className="text-xs text-muted-foreground">{a.doctor.specialty} · {a.service.icon} {a.service.name}</p>
                </div>
              </button>
              <div className="flex-1" />
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="size-4" />
                  {new Date(a.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="size-4" />
                  {a.timeSlot}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  {a.consultationType === 'online' ? <Video className="size-4" /> : <MapPin className="size-4" />}
                  {a.consultationType === 'online' ? 'Online' : 'Clinic'}
                </div>
                <StatusBadge status={a.status} />
              </div>
            </div>

            {a.reason && (
              <p className="mt-3 text-xs text-muted-foreground border-t pt-2">
                <span className="font-medium">Reason:</span> {a.reason}
              </p>
            )}
            {a.doctorNote && (
              <p className="mt-2 text-xs text-muted-foreground">
                <span className="font-medium">Doctor note:</span> {a.doctorNote}
              </p>
            )}
            {a.cancelReason && (
              <p className="mt-2 text-xs text-rose-600">
                <span className="font-medium">Cancelled:</span> {a.cancelReason}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground font-mono">{a.appointmentNo}</span>
              {a.hasPrescription && (
                <span className="flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-950/40 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <FileText className="size-3" /> Prescription
                </span>
              )}
              {a.messageCount > 0 && (
                <span className="flex items-center gap-1 rounded-md bg-violet-100 dark:bg-violet-950/40 px-2 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                  <MessageSquare className="size-3" /> {a.messageCount}
                </span>
              )}
              <div className="flex-1" />
              {a.status === 'PENDING' && onCancel && (
                <Button size="sm" variant="outline" onClick={() => onCancel(a.id)} className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30">
                  <XCircle className="size-3.5" /> Cancel
                </Button>
              )}
              {a.status === 'CONFIRMED' && onCancel && (
                <Button size="sm" variant="outline" onClick={() => onCancel(a.id)} className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30">
                  <XCircle className="size-3.5" /> Cancel
                </Button>
              )}
              {['CONFIRMED', 'COMPLETED'].includes(a.status) && (
                <Button size="sm" variant="outline" onClick={() => setMessageAppt(a)} className="gap-1.5">
                  <MessageSquare className="size-3.5" /> Message
                </Button>
              )}
              {a.status === 'COMPLETED' && (
                <Button size="sm" variant="outline" onClick={() => setPrescriptionAppt(a)} className="gap-1.5">
                  <FileText className="size-3.5" /> {a.hasPrescription ? 'View Rx' : 'Prescription'}
                </Button>
              )}
              {reviewable && a.status === 'COMPLETED' && !a.hasReview && (
                <Button size="sm" onClick={() => setReviewAppt(a)} className="gap-1.5 gradient-medical text-white">
                  <Star className="size-3.5" /> Review
                </Button>
              )}
              {reviewable && a.status === 'COMPLETED' && a.hasReview && (
                <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> Reviewed
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
      {reviewAppt && (
        <ReviewDialog
          appt={reviewAppt}
          onClose={() => setReviewAppt(null)}
          onSubmitted={() => {
            setReviewAppt(null)
            qc.invalidateQueries({ queryKey: ['appointments'] })
          }}
        />
      )}
      {prescriptionAppt && (
        <PrescriptionDialog appointment={prescriptionAppt} onClose={() => setPrescriptionAppt(null)} />
      )}
      {messageAppt && (
        <MessageDialog appointment={messageAppt} onClose={() => setMessageAppt(null)} />
      )}
    </>
  )
}

function PriorityList({ requests }: { requests: PriorityRequest[] }) {
  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-12 text-center">
        <Zap className="mx-auto size-10 text-muted-foreground/50" />
        <p className="mt-2 text-sm text-muted-foreground">No priority requests yet.</p>
        <p className="mt-1 text-xs text-muted-foreground">Need urgent care? Request a priority appointment from a doctor's profile.</p>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      {requests.map((r, i) => (
        <motion.div
          key={r.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          className="rounded-xl border bg-card p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{r.doctorName}</p>
              <p className="text-xs text-muted-foreground">Preferred: {r.preferredDate} at {r.preferredTime}</p>
            </div>
            <div className="flex items-center gap-2">
              <UrgencyBadge level={r.urgencyLevel} />
              <StatusBadge status={r.status} />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground border-t pt-2">{r.reason}</p>
          {r.doctorNote && <p className="mt-2 text-xs text-primary">Doctor: {r.doctorNote}</p>}
        </motion.div>
      ))}
    </div>
  )
}

function ReviewDialog({ appt, onClose, onSubmitted }: { appt: Appointment; onClose: () => void; onSubmitted: () => void }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setLoading(true)
    try {
      await api.createReview({ doctorId: appt.doctor.id, appointmentId: appt.id, rating, comment: comment.trim() || undefined })
      toast.success('Thank you for your review!')
      onSubmitted()
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review your visit</DialogTitle>
          <DialogDescription>How was your appointment with {appt.doctor.name}?</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} onClick={() => setRating(i)} className="transition-transform hover:scale-110">
                <Star className={cn('size-10', i <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
              </button>
            ))}
          </div>
          <Textarea
            placeholder="Share your experience (optional)…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={loading} className="gradient-medical text-white gap-2">
            {loading && <Loader2 className="size-4 animate-spin" />}
            Submit review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ReminderBanner({ appointments }: { appointments: Appointment[] }) {
  if (appointments.length === 0) return null

  const now = new Date()
  now.setHours(0, 0, 0, 0)

  // Find the next upcoming confirmed/pending appointment within 48 hours
  const next = appointments
    .filter((a) => ['CONFIRMED', 'PENDING'].includes(a.status))
    .map((a) => {
      const apptDateTime = new Date(a.date + 'T' + a.timeSlot + ':00')
      const diffMs = apptDateTime.getTime() - Date.now()
      return { appt: a, diffMs, dateTime: apptDateTime }
    })
    .filter((x) => x.diffMs > -3600000) // not more than 1 hour past
    .sort((a, b) => a.diffMs - b.diffMs)[0]

  if (!next) return null

  const isPast = next.diffMs < 0
  const isToday = next.dateTime.toDateString() === new Date().toDateString()
  const isTomorrow = next.dateTime.toDateString() === new Date(Date.now() + 86400000).toDateString()

  const hoursUntil = Math.max(0, Math.floor(next.diffMs / (1000 * 60 * 60)))
  const minsUntil = Math.max(0, Math.floor((next.diffMs % (1000 * 60 * 60)) / (1000 * 60)))

  let label = ''
  let icon = Clock
  let gradient = 'from-teal-500 to-cyan-500'

  if (isPast) {
    label = 'Your appointment is happening now'
    icon = Calendar
    gradient = 'from-rose-500 to-pink-500'
  } else if (hoursUntil === 0 && minsUntil < 60) {
    label = `Starting in ${minsUntil} minute${minsUntil !== 1 ? 's' : ''}`
    icon = Clock
    gradient = 'from-amber-500 to-orange-500'
  } else if (isToday) {
    label = `Today at ${next.appt.timeSlot} — in ${hoursUntil}h ${minsUntil}m`
    icon = Clock
    gradient = 'from-teal-500 to-cyan-500'
  } else if (isTomorrow) {
    label = `Tomorrow at ${next.appt.timeSlot}`
    icon = Calendar
    gradient = 'from-violet-500 to-purple-500'
  } else if (hoursUntil <= 48) {
    label = `In ${hoursUntil} hours — ${next.dateTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${next.appt.timeSlot}`
    icon = Calendar
    gradient = 'from-emerald-500 to-teal-500'
  } else {
    return null // more than 48h away, no reminder
  }

  const Icon = icon

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mb-4 overflow-hidden rounded-xl bg-gradient-to-r ${gradient} p-0.5 shadow-lg`}
    >
      <div className="flex items-center gap-3 rounded-[10px] bg-background/95 backdrop-blur p-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white`}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground truncate">
            {next.appt.doctor.name} · {next.appt.doctor.specialty} · {next.appt.service.icon} {next.appt.service.name}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          {next.appt.consultationType === 'online' ? (
            <span className="flex items-center gap-1 rounded-full bg-violet-100 dark:bg-violet-950/40 px-2.5 py-1 text-xs font-medium text-violet-700 dark:text-violet-300">
              <Video className="size-3" /> Online
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <MapPin className="size-3" /> Clinic
            </span>
          )}
          <StatusBadge status={next.appt.status} />
        </div>
      </div>
    </motion.div>
  )
}
