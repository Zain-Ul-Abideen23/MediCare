'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Mail, Lock, User, Phone, MapPin, Stethoscope, HeartPulse, Eye, EyeOff } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
import { toast } from 'sonner'
import { SPECIALTIES } from '@/lib/constants'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z.object({
  role: z.enum(['PATIENT', 'DOCTOR']),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'At least 6 characters'),
  phone: z.string().optional(),
  // patient
  gender: z.string().optional(),
  age: z.coerce.number().int().min(0).max(150).optional(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  emergencyContact: z.string().optional(),
  medicalNotes: z.string().optional(),
  // doctor
  specialty: z.string().optional(),
  experienceYears: z.coerce.number().int().min(0).optional(),
  clinicAddress: z.string().optional(),
  bio: z.string().optional(),
  consultationFee: z.coerce.number().int().min(0).optional(),
})

type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

export function AuthModal() {
  const { authModalOpen, authModalTab, closeAuth, setUser, openAuth, user } = useAppStore()
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'PATIENT', firstName: '', lastName: '', email: '', password: '', phone: '', gender: 'male', age: undefined, address: '', bloodGroup: '', emergencyContact: '', medicalNotes: '', specialty: 'General Physician', experienceYears: 0, clinicAddress: '', bio: '', consultationFee: 0 },
  })
  const regRole = registerForm.watch('role')

  const onLogin = async (v: LoginValues) => {
    setLoading(true)
    try {
      const u = await api.login(v.email, v.password)
      setUser(u as any)
      toast.success(`Welcome back, ${u.firstName}!`)
      closeAuth()
    } catch (e: any) {
      toast.error(e.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const onRegister = async (v: RegisterValues) => {
    setLoading(true)
    try {
      const u = await api.register(v) as any
      setUser(u)
      toast.success(`Account created. Welcome, ${u.firstName}!`)
      closeAuth()
    } catch (e: any) {
      toast.error(e.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={authModalOpen && !user} onOpenChange={(o) => !o && closeAuth()}>
      <DialogContent className="max-w-md overflow-hidden p-0 gap-0 max-h-[92vh] overflow-y-auto scrollbar-thin">
        {/* gradient header */}
        <div className="relative gradient-medical px-6 pt-6 pb-8 text-white">
          <div className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent" />
          <div className="relative flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <HeartPulse className="size-5" />
            </div>
            <span className="text-lg font-bold">MediCare</span>
          </div>
          <DialogTitle className="relative mt-4 text-2xl font-bold text-white">
            {authModalTab === 'login' ? 'Welcome back' : 'Create your account'}
          </DialogTitle>
          <DialogDescription className="relative mt-1 text-white/80">
            {authModalTab === 'login' ? 'Sign in to manage your appointments.' : 'Join thousands caring for their health today.'}
          </DialogDescription>
        </div>

        <div className="p-6">
          <Tabs value={authModalTab} onValueChange={(t) => openAuth(t as any)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign in</TabsTrigger>
              <TabsTrigger value="register">Sign up</TabsTrigger>
            </TabsList>

            {/* LOGIN */}
            <TabsContent value="login" className="mt-5">
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <Field label="Email" icon={Mail} error={loginForm.formState.errors.email?.message as string}>
                  <Input type="email" placeholder="you@example.com" {...loginForm.register('email')} />
                </Field>
                <Field label="Password" icon={Lock} error={loginForm.formState.errors.password?.message as string}>
                  <div className="relative">
                    <Input type={showPw ? 'text' : 'password'} placeholder="••••••••" {...loginForm.register('password')} />
                    <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </Field>
                <Button type="submit" disabled={loading} className="w-full gradient-medical text-white gap-2">
                  {loading && <Loader2 className="size-4 animate-spin" />}
                  Sign in
                </Button>
                <DemoCredentials />
              </form>
            </TabsContent>

            {/* REGISTER */}
            <TabsContent value="register" className="mt-5">
              <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                <div>
                  <Label className="mb-2">I am a</Label>
                  <RadioGroup
                    defaultValue="PATIENT"
                    value={regRole}
                    onValueChange={(v) => registerForm.setValue('role', v as any)}
                    className="grid grid-cols-2 gap-2"
                  >
                    <Label htmlFor="r-patient" className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                      <RadioGroupItem id="r-patient" value="PATIENT" />
                      <User className="size-4" /> Patient
                    </Label>
                    <Label htmlFor="r-doctor" className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                      <RadioGroupItem id="r-doctor" value="DOCTOR" />
                      <Stethoscope className="size-4" /> Doctor
                    </Label>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="First name" error={registerForm.formState.errors.firstName?.message as string}>
                    <Input placeholder="John" {...registerForm.register('firstName')} />
                  </Field>
                  <Field label="Last name" error={registerForm.formState.errors.lastName?.message as string}>
                    <Input placeholder="Doe" {...registerForm.register('lastName')} />
                  </Field>
                </div>

                <Field label="Email" icon={Mail} error={registerForm.formState.errors.email?.message as string}>
                  <Input type="email" placeholder="you@example.com" {...registerForm.register('email')} />
                </Field>

                <Field label="Password" icon={Lock} error={registerForm.formState.errors.password?.message as string}>
                  <Input type="password" placeholder="Min. 6 characters" {...registerForm.register('password')} />
                </Field>

                <Field label="Phone" icon={Phone} error={registerForm.formState.errors.phone?.message as string}>
                  <Input placeholder="+1 555 000 0000" {...registerForm.register('phone')} />
                </Field>

                <AnimatePresence mode="wait">
                  {regRole === 'PATIENT' ? (
                    <motion.div key="patient-fields" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Gender">
                          <Select defaultValue="male" onValueChange={(v) => registerForm.setValue('gender', v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </Field>
                        <Field label="Age">
                          <Input type="number" placeholder="30" {...registerForm.register('age')} />
                        </Field>
                      </div>
                      <Field label="Blood group">
                        <Select onValueChange={(v) => registerForm.setValue('bloodGroup', v)}>
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                              <SelectItem key={b} value={b}>{b}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Address" icon={MapPin}>
                        <Input placeholder="123 Main St, City" {...registerForm.register('address')} />
                      </Field>
                      <Field label="Emergency contact">
                        <Input placeholder="+1 555 000 0000" {...registerForm.register('emergencyContact')} />
                      </Field>
                    </motion.div>
                  ) : (
                    <motion.div key="doctor-fields" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                      <Field label="Specialty">
                        <Select defaultValue="General Physician" onValueChange={(v) => registerForm.setValue('specialty', v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {SPECIALTIES.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Experience (yrs)">
                          <Input type="number" placeholder="10" {...registerForm.register('experienceYears')} />
                        </Field>
                        <Field label="Consultation fee ($)">
                          <Input type="number" placeholder="150" {...registerForm.register('consultationFee')} />
                        </Field>
                      </div>
                      <Field label="Clinic address" icon={MapPin}>
                        <Input placeholder="123 Medical Ave, NYC" {...registerForm.register('clinicAddress')} />
                      </Field>
                      <Field label="Short bio">
                        <Input placeholder="Tell patients about yourself…" {...registerForm.register('bio')} />
                      </Field>
                      <p className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                        Doctor accounts require admin approval before going live. You will be notified once approved.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button type="submit" disabled={loading} className="w-full gradient-medical text-white gap-2">
                  {loading && <Loader2 className="size-4 animate-spin" />}
                  Create account
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, icon: Icon, error, children }: { label: string; icon?: any; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 flex items-center gap-1.5 text-sm">
        {Icon && <Icon className="size-3.5 text-muted-foreground" />}
        {label}
      </Label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  )
}

function DemoCredentials() {
  const { setUser, closeAuth } = useAppStore()
  const [loading, setLoading] = useState<string | null>(null)
  const fill = async (email: string, password: string, label: string) => {
    setLoading(label)
    try {
      const u = await api.login(email, password) as any
      setUser(u)
      toast.success(`Signed in as ${u.role.toLowerCase()}`)
      closeAuth()
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setLoading(null)
    }
  }
  return (
    <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3">
      <p className="text-xs font-semibold text-muted-foreground mb-2">Try a demo account:</p>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Patient', email: 'john.smith@email.com', pw: 'patient123' },
          { label: 'Doctor', email: 'james.carter@medicare.com', pw: 'doctor123' },
          { label: 'Admin', email: 'admin@medicare.com', pw: 'admin123' },
        ].map((d) => (
          <button
            key={d.label}
            type="button"
            disabled={!!loading}
            onClick={() => fill(d.email, d.pw, d.label)}
            className="rounded-md border bg-background px-2 py-1.5 text-xs font-medium hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
          >
            {loading === d.label ? <Loader2 className="mx-auto size-3 animate-spin" /> : d.label}
          </button>
        ))}
      </div>
    </div>
  )
}
