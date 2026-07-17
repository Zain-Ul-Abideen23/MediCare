'use client'

import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  User, Mail, Phone, MapPin, Droplet, Shield, Heart, Save, Loader2,
  Pencil, Award, DollarSign, Briefcase, Languages, Stethoscope, Calendar, Bell,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar } from '@/components/shared/avatar'
import { toast } from 'sonner'

export function ProfileTab() {
  const { user, setUser } = useAppStore()
  const qc = useQueryClient()
  const [profile, setProfile] = useState<any>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Record<string, any>>({})

  useEffect(() => {
    api.getProfile().then((r) => {
      setProfile(r.user)
      setForm({
        firstName: r.user.firstName,
        lastName: r.user.lastName,
        phone: r.user.phone || '',
        avatarUrl: r.user.avatarUrl || '',
        // patient
        gender: r.user.patient?.gender || 'male',
        age: r.user.patient?.age ?? '',
        address: r.user.patient?.address || '',
        bloodGroup: r.user.patient?.bloodGroup || '',
        emergencyContact: r.user.patient?.emergencyContact || '',
        medicalNotes: r.user.patient?.medicalNotes || '',
        // doctor
        bio: r.user.doctor?.bio || '',
        clinicAddress: r.user.doctor?.clinicAddress || '',
        consultationFee: r.user.doctor?.consultationFee ?? 0,
        languages: (r.user.doctor?.languages || []).join(', '),
        expertise: (r.user.doctor?.expertise || []).join(', '),
      })
    })
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone || null,
        avatarUrl: form.avatarUrl || null,
      }
      if (user?.role === 'PATIENT') {
        payload.gender = form.gender
        payload.age = form.age === '' ? null : Number(form.age)
        payload.address = form.address || null
        payload.bloodGroup = form.bloodGroup || null
        payload.emergencyContact = form.emergencyContact || null
        payload.medicalNotes = form.medicalNotes || null
      } else if (user?.role === 'DOCTOR') {
        payload.bio = form.bio
        payload.clinicAddress = form.clinicAddress
        payload.consultationFee = Number(form.consultationFee) || 0
        payload.languages = form.languages.split(',').map((s: string) => s.trim()).filter(Boolean)
        payload.expertise = form.expertise.split(',').map((s: string) => s.trim()).filter(Boolean)
      }
      await api.updateProfile(payload)
      toast.success('Profile updated')
      // refresh local user
      const me = await api.me()
      if (me.user) setUser(me.user as any)
      const r = await api.getProfile()
      setProfile(r.user)
      setEditing(false)
      qc.invalidateQueries({ queryKey: ['doctors'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  if (!profile) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    )
  }

  const isPatient = user?.role === 'PATIENT'
  const isDoctor = user?.role === 'DOCTOR'

  return (
    <div className="space-y-6">
      {/* Identity card */}
      <Card className="overflow-hidden">
        <div className="relative h-24 gradient-medical">
          <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent" />
        </div>
        <CardContent className="-mt-12 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <Avatar src={profile.avatarUrl} name={`${profile.firstName} ${profile.lastName}`} size={88} className="border-4 border-background shadow-lg" />
              <div className="pb-1">
                <h3 className="text-xl font-bold">{profile.firstName} {profile.lastName}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {profile.email}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary capitalize">
                  {profile.role.toLowerCase()}
                  {isDoctor && profile.doctor && (
                    <span className="ml-1">· {profile.doctor.specialty}</span>
                  )}
                </span>
              </div>
            </div>
            {!editing && (
              <Button variant="outline" onClick={() => setEditing(true)} className="gap-2">
                <Pencil className="size-4" /> Edit profile
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      {editing ? (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <h4 className="flex items-center gap-2 font-semibold">
              <User className="size-4 text-primary" /> Personal information
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FieldInput label="First name" value={form.firstName} onChange={(v) => setForm({ ...form, firstName: v })} />
              <FieldInput label="Last name" value={form.lastName} onChange={(v) => setForm({ ...form, lastName: v })} />
              <FieldInput label="Phone" icon={Phone} value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+1 555 000 0000" />
              <FieldInput label="Avatar URL" icon={User} value={form.avatarUrl} onChange={(v) => setForm({ ...form, avatarUrl: v })} placeholder="https://…" />
            </div>

            {isPatient && (
              <>
                <h4 className="flex items-center gap-2 font-semibold pt-2 border-t">
                  <Heart className="size-4 text-primary" /> Medical information
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="mb-1.5">Gender</Label>
                    <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <FieldInput label="Age" type="number" value={String(form.age)} onChange={(v) => setForm({ ...form, age: v })} />
                  <div>
                    <Label className="mb-1.5">Blood group</Label>
                    <Select value={form.bloodGroup} onValueChange={(v) => setForm({ ...form, bloodGroup: v })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <FieldInput label="Emergency contact" icon={Phone} value={form.emergencyContact} onChange={(v) => setForm({ ...form, emergencyContact: v })} placeholder="+1 555 000 0000" />
                  <div className="sm:col-span-2">
                    <FieldInput label="Address" icon={MapPin} value={form.address} onChange={(v) => setForm({ ...form, address: v })} placeholder="123 Main St, City" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5">Medical notes</Label>
                    <Textarea value={form.medicalNotes} onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })} rows={3} placeholder="Allergies, chronic conditions, medications…" />
                  </div>
                </div>
              </>
            )}

            {isDoctor && (
              <>
                <h4 className="flex items-center gap-2 font-semibold pt-2 border-t">
                  <Stethoscope className="size-4 text-primary" /> Practice information
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5">Bio</Label>
                    <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="Tell patients about yourself…" />
                  </div>
                  <FieldInput label="Clinic address" icon={MapPin} value={form.clinicAddress} onChange={(v) => setForm({ ...form, clinicAddress: v })} />
                  <FieldInput label="Consultation fee ($)" icon={DollarSign} type="number" value={String(form.consultationFee)} onChange={(v) => setForm({ ...form, consultationFee: v })} />
                  <FieldInput label="Languages (comma-separated)" icon={Languages} value={form.languages} onChange={(v) => setForm({ ...form, languages: v })} placeholder="English, Spanish" />
                  <FieldInput label="Expertise (comma-separated)" icon={Briefcase} value={form.expertise} onChange={(v) => setForm({ ...form, expertise: v })} placeholder="ECG, Heart Failure" />
                </div>
              </>
            )}

            <div className="flex gap-2 border-t pt-4">
              <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
              <Button onClick={save} disabled={saving} className="gradient-medical text-white gap-2 ml-auto">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                Save changes
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6 space-y-5">
            <h4 className="flex items-center gap-2 font-semibold">
              <User className="size-4 text-primary" /> Personal information
            </h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoRow icon={User} label="Full name" value={`${profile.firstName} ${profile.lastName}`} />
              <InfoRow icon={Mail} label="Email" value={profile.email} />
              <InfoRow icon={Phone} label="Phone" value={profile.phone || '—'} />
            </div>

            {isPatient && profile.patient && (
              <>
                <h4 className="flex items-center gap-2 font-semibold pt-2 border-t">
                  <Heart className="size-4 text-primary" /> Medical information
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoRow icon={User} label="Gender" value={profile.patient.gender || '—'} />
                  <InfoRow icon={Calendar} label="Age" value={profile.patient.age ? `${profile.patient.age} years` : '—'} />
                  <InfoRow icon={Droplet} label="Blood group" value={profile.patient.bloodGroup || '—'} />
                  <InfoRow icon={Phone} label="Emergency contact" value={profile.patient.emergencyContact || '—'} />
                  <InfoRow icon={MapPin} label="Address" value={profile.patient.address || '—'} />
                  {profile.patient.medicalNotes && (
                    <div className="sm:col-span-2">
                      <InfoRow icon={Shield} label="Medical notes" value={profile.patient.medicalNotes} />
                    </div>
                  )}
                </div>
              </>
            )}

            {isDoctor && profile.doctor && (
              <>
                <h4 className="flex items-center gap-2 font-semibold pt-2 border-t">
                  <Stethoscope className="size-4 text-primary" /> Practice information
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoRow icon={MapPin} label="Clinic address" value={profile.doctor.clinicAddress || '—'} />
                  <InfoRow icon={DollarSign} label="Consultation fee" value={`$${profile.doctor.consultationFee}`} />
                  <InfoRow icon={Languages} label="Languages" value={profile.doctor.languages.join(', ') || '—'} />
                  <InfoRow icon={Briefcase} label="Expertise" value={profile.doctor.expertise.join(', ') || '—'} />
                  <div className="sm:col-span-2">
                    <InfoRow icon={Award} label="Qualifications" value={profile.doctor.qualifications.join(' · ') || '—'} />
                  </div>
                  {profile.doctor.bio && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground mb-1">Bio</p>
                      <p className="text-sm leading-relaxed">{profile.doctor.bio}</p>
                    </div>
                  )}
                </div>
              </>
            )}

            <NotificationPreferences />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function NotificationPreferences() {
  const [prefs, setPrefs] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getNotifPrefs().then((r) => { setPrefs(r.prefs); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const toggle = async (key: string, value: boolean) => {
    setPrefs((p: any) => ({ ...p, [key]: value }))
    try {
      await api.updateNotifPrefs({ [key]: value })
    } catch (e: any) {
      // revert on error
      setPrefs((p: any) => ({ ...p, [key]: !value }))
    }
  }

  if (loading || !prefs) return null

  const items = [
    { key: 'appointmentAlerts', label: 'Appointment alerts', desc: 'Booking confirmations, status changes, and reminders' },
    { key: 'priorityAlerts', label: 'Priority requests', desc: 'Urgent appointment requests and their responses' },
    { key: 'reviewReminders', label: 'Review reminders', desc: 'Prompts to review completed appointments' },
    { key: 'scheduleChanges', label: 'Schedule changes', desc: 'Doctor schedule updates and rescheduling notices' },
    { key: 'systemUpdates', label: 'System updates', desc: 'Platform announcements and account changes' },
  ]

  return (
    <>
      <h4 className="flex items-center gap-2 font-semibold pt-2 border-t">
        <Bell className="size-4 text-primary" /> Notification preferences
      </h4>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <button
              onClick={() => toggle(item.key, !prefs[item.key])}
              className={`relative shrink-0 h-6 w-11 rounded-full transition-colors ${prefs[item.key] ? 'bg-primary' : 'bg-muted'}`}
              role="switch"
              aria-checked={prefs[item.key]}
            >
              <span
                className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${prefs[item.key] ? 'translate-x-5' : 'translate-x-0.5'}`}
              />
            </button>
          </div>
        ))}
      </div>
    </>
  )
}

function FieldInput({ label, icon: Icon, value, onChange, type = 'text', placeholder }: {
  label: string; icon?: any; value: string; onChange: (v: string) => void; type?: string; placeholder?: string
}) {
  return (
    <div>
      <Label className="mb-1.5 flex items-center gap-1.5 text-sm">
        {Icon && <Icon className="size-3.5 text-muted-foreground" />}
        {label}
      </Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-muted/30 p-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium break-words">{value}</p>
      </div>
    </div>
  )
}
