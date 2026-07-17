'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Calendar, Clock, CheckCircle2, XCircle, Users, Zap, Loader2,
  Video, MapPin, Star, CalendarDays, ChevronLeft, ChevronRight, CalendarX,
  User, Settings2, BarChart3, FileText, MessageSquare,
} from 'lucide-react'
import { api, type Appointment, type PriorityRequest, type AvailabilityDay } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge, UrgencyBadge } from '@/components/shared/badges'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { ProfileTab } from './profile-tab'
import { DoctorScheduleTab } from './doctor-schedule-tab'
import { DoctorAnalyticsTab } from './doctor-analytics-tab'
import { PrescriptionDialog } from '@/components/modals/prescription-dialog'
import { MessageDialog } from '@/components/modals/message-dialog'

export function DoctorDashboard() {
  const { user, openAuth } = useAppStore()
  const router = useRouter()
  const qc = useQueryClient()
  const [tab, setTab] = useState('requests')

  const { data: apptData } = useQuery({
    queryKey: ['appointments', 'doctor', 'all'],
    queryFn: () => api.getAppointments('doctor', 'all'),
  })
  const appts = apptData?.appointments ?? []

  const { data: prData } = useQuery({
    queryKey: ['priority-requests', 'doctor'],
    queryFn: () => api.getPriorityRequests('doctor'),
  })
  const prs = prData?.requests ?? []

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const requests = appts.filter((a) => a.status === 'PENDING')
  const todays = appts.filter((a) => a.date === todayStr && ['CONFIRMED', 'PENDING'].includes(a.status))
  const upcoming = appts.filter((a) => a.status === 'CONFIRMED')
  const completed = appts.filter((a) => a.status === 'COMPLETED')

  const handleAction = async (id: string, action: 'confirm' | 'reject' | 'cancel' | 'complete', extra?: Record<string, unknown>) => {
    try {
      await api.updateAppointment(id, { action, ...extra })
      toast.success(`Appointment ${action}ed`)
      qc.invalidateQueries({ queryKey: ['appointments'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-accent/20 to-transparent pb-16">
      <div className="relative overflow-hidden gradient-medical px-4 pb-10 pt-10 text-white sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent" />
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <button onClick={() => router.push('/')} className="mb-4 inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors cursor-pointer">
            ← Back to home
          </button>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar src={user?.avatarUrl} name={`${user?.firstName} ${user?.lastName}`} size={72} className="border-4 border-white/30 shadow-lg" />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold sm:text-3xl">Dr. {user?.firstName} {user?.lastName}</h1>
              <p className="text-white/80 text-sm flex items-center gap-2 flex-wrap">
                {user?.doctor?.specialty}
                {user?.doctorActive === false && (
                  <span className="rounded-full bg-amber-400/30 px-2 py-0.5 text-xs font-medium">Pending approval</span>
                )}
                {user?.doctorActive === true && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/30 px-2 py-0.5 text-xs font-medium">
                    <span className="size-1.5 rounded-full bg-emerald-300" /> Active
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat icon={Calendar} label="Today" value={todays.length} />
            <Stat icon={Clock} label="Requests" value={requests.length} />
            <Stat icon={CheckCircle2} label="Upcoming" value={upcoming.length} />
            <Stat icon={Users} label="Completed" value={completed.length} />
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <Card className="border-border/60 shadow-medical">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="size-5 text-primary" /> Practice dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="flex w-full overflow-x-auto scrollbar-thin h-auto gap-1 rounded-xl p-1 sm:grid sm:grid-cols-7 sm:overflow-visible">
                <TabsTrigger value="requests" className="text-xs sm:text-sm flex-none sm:flex-1">Requests ({requests.length})</TabsTrigger>
                <TabsTrigger value="today" className="text-xs sm:text-sm flex-none sm:flex-1">Today ({todays.length})</TabsTrigger>
                <TabsTrigger value="upcoming" className="text-xs sm:text-sm flex-none sm:flex-1">Upcoming ({upcoming.length})</TabsTrigger>
                <TabsTrigger value="priority" className="text-xs sm:text-sm flex-none sm:flex-1">Priority ({prs.length})</TabsTrigger>
                <TabsTrigger value="schedule" className="text-xs sm:text-sm flex-none sm:flex-1">
                  <Settings2 className="size-3.5 mr-1" />Schedule
                </TabsTrigger>
                <TabsTrigger value="analytics" className="text-xs sm:text-sm flex-none sm:flex-1">
                  <BarChart3 className="size-3.5 mr-1" />Analytics
                </TabsTrigger>
                <TabsTrigger value="profile" className="text-xs sm:text-sm flex-none sm:flex-1">
                  <User className="size-3.5 mr-1" />Profile
                </TabsTrigger>
              </TabsList>

              <TabsContent value="requests" className="mt-4">
                <DoctorApptList appts={requests} onAction={handleAction} showActions />
              </TabsContent>
              <TabsContent value="today" className="mt-4">
                <DoctorApptList appts={todays} onAction={handleAction} showActions />
              </TabsContent>
              <TabsContent value="upcoming" className="mt-4">
                <DoctorApptList appts={upcoming} onAction={handleAction} showActions />
              </TabsContent>
              <TabsContent value="priority" className="mt-4">
                <DoctorPriorityList requests={prs} />
              </TabsContent>
              <TabsContent value="schedule" className="mt-4">
                <DoctorScheduleTab />
              </TabsContent>
              <TabsContent value="analytics" className="mt-4">
                <DoctorAnalyticsTab />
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

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white/15 backdrop-blur p-3">
      <Icon className="size-5 text-white/80" />
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="text-xs text-white/70">{label}</p>
    </div>
  )
}

function DoctorApptList({ appts, onAction, showActions }: {
  appts: Appointment[]
  onAction: (id: string, action: 'confirm' | 'reject' | 'cancel' | 'complete', extra?: Record<string, unknown>) => void
  showActions?: boolean
}) {
  const [rescheduleAppt, setRescheduleAppt] = useState<Appointment | null>(null)
  const [prescriptionAppt, setPrescriptionAppt] = useState<Appointment | null>(null)
  const [messageAppt, setMessageAppt] = useState<Appointment | null>(null)
  if (appts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-12 text-center">
        <CalendarX className="mx-auto size-10 text-muted-foreground/50" />
        <p className="mt-2 text-sm text-muted-foreground">Nothing here.</p>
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
            className="rounded-xl border bg-card p-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <Avatar src={a.patient.avatarUrl} name={a.patient.name} size={48} />
                <div>
                  <p className="font-semibold">{a.patient.name}</p>
                  <p className="text-xs text-muted-foreground">{a.service.icon} {a.service.name}</p>
                </div>
              </div>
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

            <div className="mt-3 grid grid-cols-1 gap-2 border-t pt-3 text-xs sm:grid-cols-3">
              <div><span className="text-muted-foreground">Phone:</span> {a.patient.phone || '—'}</div>
              <div><span className="text-muted-foreground">Email:</span> {a.patient.email}</div>
              <div><span className="text-muted-foreground">Number:</span> <span className="font-mono">{a.appointmentNo}</span></div>
            </div>
            {a.reason && (
              <p className="mt-2 text-xs text-muted-foreground">
                <span className="font-medium">Reason:</span> {a.reason}
              </p>
            )}

            {showActions && (
              <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                {a.status === 'PENDING' && (
                  <>
                    <Button size="sm" onClick={() => onAction(a.id, 'confirm')} className="gap-1.5 gradient-medical text-white">
                      <CheckCircle2 className="size-3.5" /> Confirm
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onAction(a.id, 'reject')} className="gap-1.5 text-rose-600">
                      <XCircle className="size-3.5" /> Reject
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setRescheduleAppt(a)} className="gap-1.5">
                      <CalendarDays className="size-3.5" /> Reschedule
                    </Button>
                  </>
                )}
                {a.status === 'CONFIRMED' && (
                  <>
                    <Button size="sm" onClick={() => onAction(a.id, 'complete')} className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700">
                      <CheckCircle2 className="size-3.5" /> Mark complete
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onAction(a.id, 'cancel', { cancelReason: 'Doctor cancelled' })} className="gap-1.5 text-rose-600">
                      <XCircle className="size-3.5" /> Cancel
                    </Button>
                  </>
                )}
                {['CONFIRMED', 'COMPLETED'].includes(a.status) && (
                  <Button size="sm" variant="outline" onClick={() => setMessageAppt(a)} className="gap-1.5">
                    <MessageSquare className="size-3.5" /> Message
                    {a.messageCount > 0 && <span className="ml-0.5 flex size-4 items-center justify-center rounded-full bg-violet-500 text-[9px] font-bold text-white">{a.messageCount}</span>}
                  </Button>
                )}
                {a.status === 'COMPLETED' && (
                  <Button size="sm" variant="outline" onClick={() => setPrescriptionAppt(a)} className="gap-1.5">
                    <FileText className="size-3.5" /> {a.hasPrescription ? 'Edit Rx' : 'Write Rx'}
                  </Button>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>
      {rescheduleAppt && (
        <RescheduleDialog
          appt={rescheduleAppt}
          onClose={() => setRescheduleAppt(null)}
          onDone={() => {
            setRescheduleAppt(null)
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

function RescheduleDialog({ appt, onClose, onDone }: { appt: Appointment; onClose: () => void; onDone: () => void }) {
  const qc = useQueryClient()
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!date || !time) return toast.error('Pick date and time')
    setLoading(true)
    try {
      await api.updateAppointment(appt.id, { action: 'reschedule', newDate: date, newTime: time, doctorNote: note })
      toast.success('Rescheduled')
      qc.invalidateQueries({ queryKey: ['appointments'] })
      onDone()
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
          <DialogTitle>Reschedule appointment</DialogTitle>
          <DialogDescription>Pick a new date and time for {appt.patient.name}.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="mb-1.5">New date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>
          <div>
            <Label className="mb-1.5">New time</Label>
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <div>
            <Label className="mb-1.5">Note to patient (optional)</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Reason for rescheduling…" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={loading} className="gradient-medical text-white gap-2">
            {loading && <Loader2 className="size-4 animate-spin" />} Reschedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DoctorPriorityList({ requests }: { requests: PriorityRequest[] }) {
  const qc = useQueryClient()
  const [note, setNote] = useState<Record<string, string>>({})

  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-dashed py-12 text-center">
        <Zap className="mx-auto size-10 text-muted-foreground/50" />
        <p className="mt-2 text-sm text-muted-foreground">No priority requests.</p>
      </div>
    )
  }

  const handle = async (id: string, action: 'approve' | 'reject' | 'reschedule') => {
    try {
      await api.updatePriorityRequest(id, action, note[id])
      toast.success(`Request ${action}d`)
      qc.invalidateQueries({ queryKey: ['priority-requests'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    }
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
            <div className="flex items-center gap-3">
              <Avatar src={r.patientAvatar} name={r.patientName} size={40} />
              <div>
                <p className="font-semibold">{r.patientName}</p>
                <p className="text-xs text-muted-foreground">{r.patientEmail} · {r.patientPhone || 'no phone'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <UrgencyBadge level={r.urgencyLevel} />
              <StatusBadge status={r.status} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 border-t pt-3 text-xs sm:grid-cols-3">
            <div><span className="text-muted-foreground">Preferred:</span> {r.preferredDate}</div>
            <div><span className="text-muted-foreground">Time:</span> {r.preferredTime}</div>
            <div><span className="text-muted-foreground">Submitted:</span> {new Date(r.createdAt).toLocaleDateString()}</div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{r.reason}</p>

          {r.status === 'PENDING' && (
            <>
              <Textarea
                value={note[r.id] || ''}
                onChange={(e) => setNote((s) => ({ ...s, [r.id]: e.target.value }))}
                rows={2}
                placeholder="Note to patient (optional)…"
                className="mt-3"
              />
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={() => handle(r.id, 'approve')} className="gap-1.5 gradient-medical text-white">
                  <CheckCircle2 className="size-3.5" /> Approve
                </Button>
                <Button size="sm" variant="outline" onClick={() => handle(r.id, 'reschedule')} className="gap-1.5">
                  <CalendarDays className="size-3.5" /> Reschedule
                </Button>
                <Button size="sm" variant="outline" onClick={() => handle(r.id, 'reject')} className="gap-1.5 text-rose-600">
                  <XCircle className="size-3.5" /> Reject
                </Button>
              </div>
            </>
          )}
          {r.doctorNote && <p className="mt-2 text-xs text-primary">Your note: {r.doctorNote}</p>}
        </motion.div>
      ))}
    </div>
  )
}
