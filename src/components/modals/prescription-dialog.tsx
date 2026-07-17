'use client'

import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, Plus, Trash2, Loader2, Pill, Stethoscope, ClipboardList,
  CalendarClock, Save, CheckCircle2, Lock, Printer, Download,
} from 'lucide-react'
import { api, type Appointment, type Prescription } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
}

const emptyMed: Medication = { name: '', dosage: '', frequency: '', duration: '' }

export function PrescriptionDialog({
  appointment,
  onClose,
}: {
  appointment: Appointment
  onClose: () => void
}) {
  const { user } = useAppStore()
  const qc = useQueryClient()
  const isDoctor = user?.role === 'DOCTOR'

  const { data, isLoading } = useQuery({
    queryKey: ['prescription', appointment.id],
    queryFn: () => api.getPrescription(appointment.id),
  })
  const prescription = data?.prescription || null

  const [diagnosis, setDiagnosis] = useState('')
  const [medications, setMedications] = useState<Medication[]>([{ ...emptyMed }])
  const [instructions, setInstructions] = useState('')
  const [followUp, setFollowUp] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (prescription) {
      setDiagnosis(prescription.diagnosis)
      setMedications(prescription.medications.length > 0 ? prescription.medications : [{ ...emptyMed }])
      setInstructions(prescription.instructions || '')
      setFollowUp(prescription.followUp || '')
    }
  }, [prescription])

  const addMed = () => setMedications((m) => [...m, { ...emptyMed }])
  const removeMed = (i: number) => setMedications((m) => m.filter((_, idx) => idx !== i))
  const updateMed = (i: number, field: keyof Medication, value: string) =>
    setMedications((m) => m.map((med, idx) => (idx === i ? { ...med, [field]: value } : med)))

  const save = async () => {
    if (diagnosis.length < 3) return toast.error('Diagnosis is required (min 3 characters)')
    const validMeds = medications.filter((m) => m.name.trim() && m.dosage.trim() && m.frequency.trim() && m.duration.trim())
    if (validMeds.length === 0) return toast.error('At least one complete medication is required')
    setSaving(true)
    try {
      await api.savePrescription({
        appointmentId: appointment.id,
        diagnosis: diagnosis.trim(),
        medications: validMeds,
        instructions: instructions.trim() || undefined,
        followUp: followUp.trim() || undefined,
      })
      toast.success('Prescription saved')
      qc.invalidateQueries({ queryKey: ['prescription', appointment.id] })
      qc.invalidateQueries({ queryKey: ['appointments'] })
      onClose()
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const handlePrint = () => {
    if (!prescription) return
    const meds = prescription.medications
    const printWindow = window.open('', '_blank', 'width=800,height=900')
    if (!printWindow) {
      toast.error('Please allow pop-ups to print the prescription')
      return
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - ${appointment.appointmentNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Georgia, serif; padding: 40px; color: #1a1a1a; max-width: 700px; margin: 0 auto; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0d9488; padding-bottom: 20px; margin-bottom: 30px; }
          .logo { font-size: 28px; font-weight: bold; color: #0d9488; }
          .logo span { color: #10b981; }
          .tagline { font-size: 12px; color: #666; margin-top: 4px; }
          .meta { text-align: right; font-size: 12px; color: #666; line-height: 1.6; }
          .rx-symbol { font-size: 48px; font-weight: bold; color: #0d9488; margin: 20px 0 10px; font-family: serif; }
          .section { margin-bottom: 24px; }
          .section h3 { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #0d9488; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
          .section p { font-size: 15px; line-height: 1.6; }
          .patient-info { display: flex; gap: 40px; margin-bottom: 24px; font-size: 13px; }
          .patient-info div { line-height: 1.8; }
          .patient-info strong { color: #374151; }
          .meds-table { width: 100%; border-collapse: collapse; margin: 12px 0; }
          .meds-table th { background: #f0fdfa; padding: 10px 12px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #0d9488; border: 1px solid #d1d5db; }
          .meds-table td { padding: 10px 12px; border: 1px solid #d1d5db; font-size: 14px; }
          .meds-table tr:nth-child(even) td { background: #f9fafb; }
          .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; }
          .signature { text-align: right; }
          .signature-line { width: 200px; border-top: 1px solid #333; margin-bottom: 4px; }
          .signature p { font-size: 13px; color: #666; }
          .signature .name { font-weight: bold; color: #1a1a1a; font-size: 15px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">Medi<span>Care</span></div>
            <div class="tagline">Your Health, Our Priority</div>
          </div>
          <div class="meta">
            <strong>Prescription #${appointment.appointmentNo}</strong><br>
            Date: ${new Date(prescription.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}<br>
            ${appointment.doctor.clinicAddress || ''}
          </div>
        </div>

        <div class="patient-info">
          <div>
            <strong>Patient:</strong> ${appointment.patient.name}<br>
            <strong>Phone:</strong> ${appointment.patient.phone || '—'}
          </div>
          <div>
            <strong>Doctor:</strong> ${appointment.doctor.name}<br>
            <strong>Specialty:</strong> ${appointment.doctor.specialty}
          </div>
        </div>

        <div class="rx-symbol">℞</div>

        <div class="section">
          <h3>Diagnosis</h3>
          <p>${prescription.diagnosis}</p>
        </div>

        <div class="section">
          <h3>Medications</h3>
          <table class="meds-table">
            <thead>
              <tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr>
            </thead>
            <tbody>
              ${meds.map(m => `<tr><td><strong>${m.name}</strong></td><td>${m.dosage}</td><td>${m.frequency}</td><td>${m.duration}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        ${prescription.instructions ? `<div class="section"><h3>Instructions</h3><p>${prescription.instructions}</p></div>` : ''}
        ${prescription.followUp ? `<div class="section"><h3>Follow-up</h3><p>${prescription.followUp}</p></div>` : ''}

        <div class="footer">
          <div style="font-size: 11px; color: #999; max-width: 250px;">
            This prescription was generated electronically via MediCare. Please present this document at your pharmacy.
          </div>
          <div class="signature">
            <div class="signature-line"></div>
            <p class="name">${appointment.doctor.name}</p>
            <p>${appointment.doctor.specialty}</p>
          </div>
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="size-5" />
            </div>
            {isDoctor ? (prescription ? 'Edit prescription' : 'Write prescription') : 'View prescription'}
          </DialogTitle>
          <DialogDescription>
            Appointment {appointment.appointmentNo} · {appointment.doctor.name} · {appointment.patient.name}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : !isDoctor && !prescription ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <FileText className="size-8 text-muted-foreground" />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">No prescription has been added yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Your doctor will add one after your appointment is completed.</p>
          </div>
        ) : (
          <div className="overflow-y-auto scrollbar-thin flex-1 pr-1 space-y-5">
            {/* Diagnosis */}
            <div>
              <Label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                <Stethoscope className="size-4 text-primary" /> Diagnosis
              </Label>
              {isDoctor ? (
                <Input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Hypertension, Type 2 Diabetes…"
                />
              ) : (
                <p className="rounded-lg border bg-muted/30 p-3 text-sm font-medium">{prescription?.diagnosis}</p>
              )}
            </div>

            {/* Medications */}
            <div>
              <Label className="mb-2 flex items-center gap-1.5 text-sm font-medium">
                <Pill className="size-4 text-primary" /> Medications
              </Label>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {(isDoctor ? medications : prescription?.medications || []).map((med, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="rounded-xl border bg-card p-3"
                    >
                      {isDoctor ? (
                        <>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-muted-foreground">Medication {i + 1}</span>
                            {medications.length > 1 && (
                              <button
                                onClick={() => removeMed(i)}
                                className="flex size-7 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/30 transition-colors"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <Input placeholder="Medicine name" value={med.name} onChange={(e) => updateMed(i, 'name', e.target.value)} />
                            <Input placeholder="Dosage (e.g. 500mg)" value={med.dosage} onChange={(e) => updateMed(i, 'dosage', e.target.value)} />
                            <Input placeholder="Frequency (e.g. Twice daily)" value={med.frequency} onChange={(e) => updateMed(i, 'frequency', e.target.value)} />
                            <Input placeholder="Duration (e.g. 7 days)" value={med.duration} onChange={(e) => updateMed(i, 'duration', e.target.value)} />
                          </div>
                        </>
                      ) : (
                        <div className="flex items-start gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Pill className="size-4" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{med.name}</p>
                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                              <span><strong className="text-foreground">{med.dosage}</strong></span>
                              <span>{med.frequency}</span>
                              <span>for {med.duration}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              {isDoctor && (
                <Button variant="outline" size="sm" onClick={addMed} className="mt-2 gap-1.5 w-full border-dashed">
                  <Plus className="size-4" /> Add medication
                </Button>
              )}
            </div>

            {/* Instructions */}
            <div>
              <Label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                <ClipboardList className="size-4 text-primary" /> Instructions
              </Label>
              {isDoctor ? (
                <Textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                  placeholder="General instructions for the patient…"
                />
              ) : prescription?.instructions ? (
                <p className="rounded-lg border bg-muted/30 p-3 text-sm">{prescription.instructions}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">No specific instructions.</p>
              )}
            </div>

            {/* Follow-up */}
            <div>
              <Label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                <CalendarClock className="size-4 text-primary" /> Follow-up advice
              </Label>
              {isDoctor ? (
                <Textarea
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                  rows={2}
                  placeholder="e.g. Follow-up in 2 weeks, return if symptoms worsen…"
                />
              ) : prescription?.followUp ? (
                <p className="rounded-lg border bg-muted/30 p-3 text-sm">{prescription.followUp}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">No follow-up advice.</p>
              )}
            </div>

            {!isDoctor && prescription && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 text-xs text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                  <Lock className="size-3.5 shrink-0" />
                  <span>Prescribed by {appointment.doctor.name} on {new Date(prescription.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.</span>
                </div>
                <Button onClick={handlePrint} variant="outline" className="w-full gap-2 border-primary/30 text-primary hover:bg-primary/5">
                  <Printer className="size-4" /> Print / Save as PDF
                </Button>
              </div>
            )}
          </div>
        )}

        {isDoctor && (
          <DialogFooter>
            {prescription && (
              <Button variant="outline" onClick={handlePrint} className="gap-2 mr-auto">
                <Printer className="size-4" /> Print
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gradient-medical text-white gap-2">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {prescription ? 'Update prescription' : 'Save prescription'}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
