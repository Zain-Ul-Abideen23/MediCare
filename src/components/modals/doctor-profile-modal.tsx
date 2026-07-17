'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, MapPin, Phone, Mail, Award, Languages, Clock, GraduationCap,
  Star, Calendar, Stethoscope, ShieldCheck, Users, Zap, Loader2, AlertTriangle,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Avatar } from '@/components/shared/avatar'
import { Stars } from '@/components/shared/stars'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DOW_KEY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export function DoctorProfileModal() {
  const { doctorProfileId, closeDoctorProfile, openBooking, user, openAuth } = useAppStore()
  const [priorityOpen, setPriorityOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['doctor', doctorProfileId],
    queryFn: () => api.getDoctor(doctorProfileId!),
    enabled: !!doctorProfileId,
  })
  const doctor = data?.doctor

  const handleClose = () => closeDoctorProfile()

  const handleBook = () => {
    if (!doctor) return
    if (!user) {
      toast.info('Please sign in to book an appointment')
      openAuth('register')
      return
    }
    if (user.role !== 'PATIENT') {
      toast.error('Only patients can book appointments')
      return
    }
    const docId = doctor.id
    const svcId = doctor.services[0]?.id
    closeDoctorProfile()
    // small delay so the profile exit animation completes before booking opens
    setTimeout(() => openBooking(docId, svcId), 350)
  }

  const handlePriority = () => {
    if (!doctor) return
    if (!user) {
      toast.info('Please sign in to request a priority appointment')
      openAuth('register')
      return
    }
    if (user.role !== 'PATIENT') {
      toast.error('Only patients can request priority appointments')
      return
    }
    setPriorityOpen(true)
  }

  return (
    <AnimatePresence>
      {doctorProfileId && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="fixed right-0 top-0 z-[70] h-full w-full max-w-2xl bg-background shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="relative gradient-medical px-6 pt-6 pb-6 text-white shrink-0">
              <button onClick={handleClose} className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 backdrop-blur cursor-pointer transition-colors">
                <X className="size-5" />
              </button>
              <div className="flex items-center gap-2 text-sm text-white/80">
                <Stethoscope className="size-4" />
                Doctor profile
              </div>
            </div>

            {isLoading || !doctor ? (
              <div className="flex flex-1 items-center justify-center">
                <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : (
              <>
              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto scrollbar-thin">
                <div className="px-6 pb-6">
                  {/* avatar + name */}
                  <div className="-mt-12 flex items-end gap-4 mb-6">
                    <Avatar src={doctor.avatarUrl} name={doctor.name} size={96} className="border-4 border-background shadow-lg" />
                    <div className="pb-1">
                      <h2 className="text-2xl font-bold">{doctor.name}</h2>
                      <p className="text-primary font-medium">{doctor.specialty}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Stars rating={doctor.rating} size={14} />
                        <span className="text-sm text-muted-foreground">
                          {doctor.rating.toFixed(1)} · {doctor.totalReviews} reviews
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* quick stats */}
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    <Stat icon={Users} label="Patients" value={doctor.totalPatients.toLocaleString()} />
                    <Stat icon={Award} label="Experience" value={`${doctor.experienceYears} yrs`} />
                    <Stat icon={ShieldCheck} label="Verified" value="Yes" />
                  </div>

                  {/* bio */}
                  <Section title="About" icon={Stethoscope}>
                    <p className="text-sm text-muted-foreground leading-relaxed">{doctor.bio}</p>
                  </Section>

                  {/* services */}
                  {doctor.services.length > 0 && (
                    <Section title="Services" icon={Star}>
                      <div className="flex flex-wrap gap-2">
                        {doctor.services.map((s) => (
                          <span key={s.id} className="rounded-lg border bg-card px-3 py-1.5 text-sm">
                            {s.icon} {s.name}
                          </span>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* expertise */}
                  <Section title="Expertise" icon={Zap}>
                    <div className="flex flex-wrap gap-2">
                      {doctor.expertise.map((e) => (
                        <span key={e} className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground font-medium">
                          {e}
                        </span>
                      ))}
                    </div>
                  </Section>

                  {/* education */}
                  <Section title="Education & Qualifications" icon={GraduationCap}>
                    <ul className="space-y-2">
                      {doctor.qualifications.map((q) => (
                        <li key={q} className="flex items-start gap-2 text-sm">
                          <span className="mt-1.5 size-1.5 rounded-full bg-primary" />
                          {q}
                        </li>
                      ))}
                    </ul>
                  </Section>

                  {/* contact */}
                  <Section title="Contact & Location" icon={MapPin}>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span className="text-muted-foreground">{doctor.clinicAddress}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="size-4 shrink-0 text-primary" />
                        <span className="text-muted-foreground">{doctor.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="size-4 shrink-0 text-primary" />
                        <span className="text-muted-foreground">{doctor.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Languages className="size-4 shrink-0 text-primary" />
                        <span className="text-muted-foreground">{doctor.languages.join(', ')}</span>
                      </div>
                    </div>
                  </Section>

                  {/* working hours */}
                  <Section title="Working hours" icon={Clock}>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {DOW.map((day, i) => {
                        const wh = (doctor.workingHours as any)?.[DOW_KEY[i]]
                        return (
                          <div key={day} className="rounded-lg border bg-card px-3 py-2">
                            <p className="text-xs font-semibold">{day}</p>
                            <p className="text-xs text-muted-foreground">
                              {wh ? `${wh.start} – ${wh.end}` : 'Closed'}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </Section>

                  {/* reviews */}
                  <Section title={`Patient reviews (${doctor.reviews.length})`}>
                    {doctor.reviews.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No reviews yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {doctor.reviews.map((r) => (
                          <div key={r.id} className="rounded-xl border bg-card p-4">
                            <div className="flex items-center gap-2">
                              <Avatar src={r.patientAvatar} name={r.patientName} size={32} />
                              <div className="flex-1">
                                <p className="text-sm font-medium">{r.patientName}</p>
                                <Stars rating={r.rating} size={12} />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {new Date(r.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            {r.comment && <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </Section>
                </div>
              </div>

              {/* Sticky bottom CTA */}
              <div className="shrink-0 border-t bg-background/95 backdrop-blur px-6 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="shrink-0">
                    <p className="text-xs text-muted-foreground">Consultation fee</p>
                    <p className="text-xl font-bold">${doctor.consultationFee}</p>
                  </div>
                  <div className="flex flex-1 gap-2 justify-end">
                    <Button variant="outline" onClick={handlePriority} className="gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/30 cursor-pointer">
                      <Zap className="size-4" /> <span className="hidden sm:inline">Priority</span>
                    </Button>
                    <Button size="lg" onClick={handleBook} className="gradient-medical text-white gap-2 cursor-pointer">
                      <Calendar className="size-5" /> Book appointment
                    </Button>
                  </div>
                </div>
              </div>
            </>
            )}
            {priorityOpen && doctor && (
              <PriorityDialog doctorId={doctor.id} doctorName={doctor.name} onClose={() => setPriorityOpen(false)} />
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-3 text-center">
      <Icon className="mx-auto size-5 text-primary" />
      <p className="mt-1 text-lg font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function Section({ title, icon: Icon, children }: { title: string; icon?: any; children: React.ReactNode }) {
  return (
    <div className="mt-8">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {Icon && <Icon className="size-4" />}
        {title}
      </h3>
      {children}
    </div>
  )
}

function PriorityDialog({ doctorId, doctorName, onClose }: { doctorId: string; doctorName: string; onClose: () => void }) {
  const [reason, setReason] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [preferredTime, setPreferredTime] = useState('09:00')
  const [urgency, setUrgency] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('HIGH')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (reason.length < 5) {
      toast.error('Please describe your reason (at least 5 characters)')
      return
    }
    if (!preferredDate) {
      toast.error('Please pick a preferred date')
      return
    }
    setLoading(true)
    try {
      await api.createPriorityRequest({
        doctorId,
        reason: reason.trim(),
        preferredDate,
        preferredTime,
        urgencyLevel: urgency,
      })
      toast.success('Priority request submitted! The doctor will review it shortly.')
      onClose()
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="size-5 text-amber-500" /> Priority appointment request
          </DialogTitle>
          <DialogDescription>
            Request an urgent appointment with {doctorName}. The doctor will review and respond.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>Priority appointments may incur additional consultation charges at the clinic. Payment is not processed on this platform.</span>
          </div>

          <div>
            <Label className="mb-1.5">Reason for urgency *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Describe your symptoms and why this is urgent…"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5">Preferred date</Label>
              <Input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} min={today} />
            </div>
            <div>
              <Label className="mb-1.5">Preferred time</Label>
              <Input type="time" value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} />
            </div>
          </div>

          <div>
            <Label className="mb-1.5">Urgency level</Label>
            <Select value={urgency} onValueChange={(v) => setUrgency(v as any)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">Low — within a week is fine</SelectItem>
                <SelectItem value="MEDIUM">Medium — within a few days</SelectItem>
                <SelectItem value="HIGH">High — as soon as possible</SelectItem>
                <SelectItem value="CRITICAL">Critical — emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={loading} className="gradient-medical text-white gap-2">
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Zap className="size-4" />}
            Submit request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
