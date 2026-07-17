'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Calendar, Clock, Video, MapPin, ChevronLeft, ChevronRight,
  CheckCircle2, Loader2, FileText, Stethoscope, Zap,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api, type AvailabilityDay } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Avatar } from '@/components/shared/avatar'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type Step = 'datetime' | 'details' | 'done'

export function BookingModal() {
  const { bookingDoctorId, bookingServiceId, closeBooking, user } = useAppStore()
  const [step, setStep] = useState<Step>('datetime')
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [serviceId, setServiceId] = useState<string | null>(bookingServiceId)
  const [consultationType, setConsultationType] = useState<'online' | 'clinic'>('clinic')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [apptNo, setApptNo] = useState<string | null>(null)

  const { data: doctorData } = useQuery({
    queryKey: ['doctor', bookingDoctorId],
    queryFn: () => api.getDoctor(bookingDoctorId!),
    enabled: !!bookingDoctorId,
  })
  const doctor = doctorData?.doctor

  // compute month string
  const baseDate = new Date()
  baseDate.setDate(1)
  baseDate.setMonth(baseDate.getMonth() + monthOffset)
  const monthStr = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}`

  const { data: availData, isLoading: availLoading } = useQuery({
    queryKey: ['availability', bookingDoctorId, monthStr],
    queryFn: () => api.getAvailability(bookingDoctorId!, monthStr),
    enabled: !!bookingDoctorId,
    refetchOnMount: true,
  })

  const availability: AvailabilityDay[] = availData?.availability ?? []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const canGoPrev = monthOffset > 0 || (baseDate.getFullYear() === today.getFullYear() && baseDate.getMonth() === today.getMonth())

  // reset when reopening
  useEffect(() => {
    if (bookingDoctorId) {
      setStep('datetime')
      setMonthOffset(0)
      setSelectedDate(null)
      setSelectedSlot(null)
      setServiceId(bookingServiceId)
      setConsultationType('clinic')
      setReason('')
      setApptNo(null)
    }
  }, [bookingDoctorId, bookingServiceId])

  const selectedDay = availability.find((a) => a.date === selectedDate)
  const selectedService = doctor?.services.find((s) => s.id === serviceId) || doctor?.services[0]

  const handleConfirm = async () => {
    if (!doctor || !selectedDate || !selectedSlot || !selectedService) return
    setLoading(true)
    try {
      const r = await api.bookAppointment({
        doctorId: doctor.id,
        serviceId: selectedService.id,
        date: selectedDate,
        timeSlot: selectedSlot,
        consultationType,
        reason: reason.trim() || undefined,
      })
      setApptNo(r.appointment.appointmentNo)
      setStep('done')
      toast.success('Appointment requested!')
    } catch (e: any) {
      toast.error(e.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    closeBooking()
  }

  return (
    <Dialog open={!!bookingDoctorId} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-3xl p-0 gap-0 max-h-[92vh] overflow-hidden">
        {/* header */}
        <div className="flex items-center justify-between gradient-medical px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            {doctor && <Avatar src={doctor.avatarUrl} name={doctor.name} size={36} />}
            <div>
              <p className="text-sm font-semibold">{doctor?.name}</p>
              <p className="text-xs text-white/80">{doctor?.specialty} · Booking appointment</p>
            </div>
          </div>
          <button onClick={handleClose} className="flex size-8 items-center justify-center rounded-full bg-white/20 hover:bg-white/30">
            <X className="size-4" />
          </button>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2 border-b px-6 py-3">
          {[
            { key: 'datetime', label: 'Date & Time' },
            { key: 'details', label: 'Details' },
            { key: 'done', label: 'Confirmed' },
          ].map((s, i) => {
            const active = step === s.key
            const done = (step === 'details' && s.key === 'datetime') || (step === 'done' && s.key !== 'done')
            return (
              <div key={s.key} className="flex flex-1 items-center gap-2">
                <div className={cn(
                  'flex size-7 items-center justify-center rounded-full text-xs font-bold transition-colors',
                  active ? 'gradient-medical text-white' : done ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'
                )}>
                  {done ? <CheckCircle2 className="size-4" /> : i + 1}
                </div>
                <span className={cn('text-xs font-medium', active ? 'text-foreground' : 'text-muted-foreground')}>{s.label}</span>
                {i < 2 && <div className="h-px flex-1 bg-border" />}
              </div>
            )
          })}
        </div>

        <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
          <AnimatePresence mode="wait">
            {step === 'datetime' && (
              <motion.div key="dt" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6">
                {/* Service selector */}
                {doctor && doctor.services.length > 0 && (
                  <div className="mb-5">
                    <Label className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                      <Stethoscope className="size-4" /> Service
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {doctor.services.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setServiceId(s.id)}
                          className={cn(
                            'rounded-lg border px-3 py-2 text-sm transition-colors',
                            serviceId === s.id ? 'border-primary bg-primary/5 text-primary' : 'hover:border-primary/50'
                          )}
                        >
                          {s.icon} {s.name}
                          <span className="ml-1.5 text-xs text-muted-foreground">· {s.durationMinutes}min</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Month nav */}
                <div className="mb-3 flex items-center justify-between">
                  <Label className="flex items-center gap-1.5 text-sm font-medium">
                    <Calendar className="size-4" /> Select date
                  </Label>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" disabled={!canGoPrev} onClick={() => setMonthOffset((m) => m - 1)} className="size-8">
                      <ChevronLeft className="size-4" />
                    </Button>
                    <span className="min-w-28 text-center text-sm font-medium">
                      {baseDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </span>
                    <Button variant="ghost" size="icon" onClick={() => setMonthOffset((m) => m + 1)} className="size-8">
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>
                </div>

                {/* Date grid */}
                {availLoading ? (
                  <div className="grid grid-cols-7 gap-1.5">
                    {Array.from({ length: 35 }).map((_, i) => (
                      <div key={i} className="aspect-square animate-pulse rounded-lg bg-muted" />
                    ))}
                  </div>
                ) : (
                  <>
                    {/* weekday headers */}
                    <div className="mb-1 grid grid-cols-7 gap-1.5">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={i} className="text-center text-xs font-medium text-muted-foreground">{d}</div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {/* leading blanks */}
                      {Array.from({ length: new Date(baseDate.getFullYear(), baseDate.getMonth(), 1).getDay() }).map((_, i) => (
                        <div key={`b${i}`} />
                      ))}
                      {availability.map((day) => {
                        const d = new Date(day.date + 'T00:00:00')
                        const isSel = day.date === selectedDate
                        return (
                          <button
                            key={day.date}
                            disabled={!day.available}
                            onClick={() => { setSelectedDate(day.date); setSelectedSlot(null) }}
                            className={cn(
                              'aspect-square rounded-lg text-sm font-medium transition-all relative',
                              isSel && 'gradient-medical text-white shadow-medical',
                              !isSel && day.available && 'hover:border-primary border border-border bg-card',
                              !day.available && 'text-muted-foreground/40 cursor-not-allowed bg-muted/30'
                            )}
                          >
                            {d.getDate()}
                            {day.available && !isSel && (
                              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 size-1 rounded-full bg-emerald-500" />
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {/* Time slots */}
                    {selectedDay && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                        <Label className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                          <Clock className="size-4" /> Available time slots
                        </Label>
                        {selectedDay.slots.length === 0 ? (
                          <p className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">No slots available.</p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {selectedDay.slots.map((slot) => (
                              <button
                                key={slot}
                                onClick={() => setSelectedSlot(slot)}
                                className={cn(
                                  'rounded-lg border px-3 py-2 text-sm font-medium transition-all',
                                  selectedSlot === slot
                                    ? 'gradient-medical text-white border-transparent shadow-medical'
                                    : 'hover:border-primary hover:bg-primary/5 bg-card'
                                )}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* Consultation type */}
                    {selectedSlot && selectedService && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                        <Label className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                          <Video className="size-4" /> Consultation type
                        </Label>
                        <RadioGroup
                          value={consultationType}
                          onValueChange={(v) => setConsultationType(v as any)}
                          className="grid grid-cols-2 gap-2"
                        >
                          {(selectedService.consultationType === 'online' || selectedService.consultationType === 'both') && (
                            <Label htmlFor="ct-online" className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                              <RadioGroupItem id="ct-online" value="online" />
                              <Video className="size-4" />
                              <div>
                                <p className="text-sm font-medium">Online</p>
                                <p className="text-xs text-muted-foreground">Video call</p>
                              </div>
                            </Label>
                          )}
                          {(selectedService.consultationType === 'clinic' || selectedService.consultationType === 'both') && (
                            <Label htmlFor="ct-clinic" className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                              <RadioGroupItem id="ct-clinic" value="clinic" />
                              <MapPin className="size-4" />
                              <div>
                                <p className="text-sm font-medium">Clinic visit</p>
                                <p className="text-xs text-muted-foreground">In person</p>
                              </div>
                            </Label>
                          )}
                        </RadioGroup>
                      </motion.div>
                    )}
                  </>
                )}
              </motion.div>
            )}

            {step === 'details' && (
              <motion.div key="det" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6">
                <Label className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                  <FileText className="size-4" /> Reason for visit (optional)
                </Label>
                <Textarea
                  placeholder="Describe your symptoms or reason for the appointment…"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                />

                {/* Summary */}
                <div className="mt-5 rounded-xl border bg-card p-4">
                  <h4 className="mb-3 text-sm font-semibold">Appointment summary</h4>
                  <div className="space-y-2 text-sm">
                    <Row label="Doctor" value={doctor?.name || ''} />
                    <Row label="Service" value={selectedService ? `${selectedService.icon} ${selectedService.name}` : ''} />
                    <Row label="Date" value={selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''} />
                    <Row label="Time" value={selectedSlot || ''} />
                    <Row label="Type" value={consultationType === 'online' ? 'Online (video)' : 'Clinic visit'} />
                    <Row label="Fee" value={`$${doctor?.consultationFee ?? 0}`} />
                    <Row label="Patient" value={`${user?.firstName} ${user?.lastName}`} />
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                  <Zap className="mt-0.5 size-4 shrink-0" />
                  <span>No online payment required. Consultation fees are paid directly at the clinic. Online consultations are free for follow-ups.</span>
                </div>

                <div className="mt-5 flex gap-2">
                  <Button variant="outline" onClick={() => setStep('datetime')} className="gap-2">
                    <ChevronLeft className="size-4" /> Back
                  </Button>
                  <Button onClick={handleConfirm} disabled={loading} className="flex-1 gradient-medical text-white gap-2">
                    {loading ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                    Confirm appointment
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 'done' && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                  className="mx-auto flex size-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50"
                >
                  <CheckCircle2 className="size-12 text-emerald-600 dark:text-emerald-400" />
                </motion.div>
                <h3 className="mt-5 text-xl font-bold">Appointment requested!</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your appointment is pending confirmation from the doctor. You will receive a notification once confirmed.
                </p>

                <div className="mx-auto mt-6 max-w-sm rounded-xl border bg-card p-4">
                  <p className="text-xs text-muted-foreground">Your appointment number</p>
                  <p className="mt-1 text-2xl font-bold text-gradient-medical tracking-wider">{apptNo}</p>
                  <div className="mt-3 space-y-1.5 border-t pt-3 text-left text-sm">
                    <Row label="Doctor" value={doctor?.name || ''} />
                    <Row label="Date" value={selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : ''} />
                    <Row label="Time" value={selectedSlot || ''} />
                  </div>
                </div>

                <Button onClick={handleClose} className="mt-6 gradient-medical text-white gap-2">
                  Done
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer action for datetime step */}
        {step === 'datetime' && (
          <div className="border-t bg-card/50 px-6 py-4">
            <Button
              onClick={() => setStep('details')}
              disabled={!selectedDate || !selectedSlot || !serviceId}
              className="w-full gradient-medical text-white gap-2"
            >
              Continue <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  )
}
