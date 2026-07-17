'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Users, Stethoscope, Calendar, Clock, CheckCircle2, XCircle,
  Zap, TrendingUp, Activity, Award, ChevronRight, BarChart3,
  UserCog, Search, Loader2, Mail, Phone, Star, FileText,
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts'
import { api, type AdminUser } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar } from '@/components/shared/avatar'
import { Stars } from '@/components/shared/stars'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { AdminServicesTab } from './admin-services-tab'

const PIE_COLORS = ['#0d9488', '#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6', '#84cc16', '#f97316']

export function AdminDashboard() {
  const { user } = useAppStore()
  const router = useRouter()
  const [tab, setTab] = useState('overview')
  const { data, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: api.getAdminStats })

  if (isLoading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const { stats, specialtyDistribution, trend, patientGrowth, topDoctors } = data
  const statusData = [
    { name: 'Pending', value: stats.pendingAppointments, color: '#f59e0b' },
    { name: 'Confirmed', value: stats.confirmedAppointments, color: '#10b981' },
    { name: 'Completed', value: stats.completedAppointments, color: '#0d9488' },
    { name: 'Cancelled', value: stats.cancelledAppointments, color: '#ef4444' },
    { name: 'Rejected', value: stats.rejectedAppointments, color: '#ec4899' },
  ]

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
              <h1 className="text-2xl font-bold sm:text-3xl">Admin Control Center</h1>
              <p className="text-white/80 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex w-full overflow-x-auto scrollbar-thin h-auto gap-1 rounded-xl p-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
            <TabsTrigger value="overview" className="gap-1.5 flex-none sm:flex-1 text-xs sm:text-sm">
              <BarChart3 className="size-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5 flex-none sm:flex-1 text-xs sm:text-sm">
              <UserCog className="size-4" /> Users
            </TabsTrigger>
            <TabsTrigger value="services" className="gap-1.5 flex-none sm:flex-1 text-xs sm:text-sm">
              <Stethoscope className="size-4" /> Services
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              <StatCard icon={Stethoscope} label="Total Doctors" value={stats.totalDoctors} sub={`${stats.activeDoctors} active`} color="from-teal-500 to-cyan-500" />
              <StatCard icon={Users} label="Total Patients" value={stats.totalPatients} sub={`+${stats.newPatientsThisMonth} this month`} color="from-emerald-500 to-teal-500" />
              <StatCard icon={Calendar} label="Total Appts" value={stats.totalAppointments} color="from-cyan-500 to-sky-500" />
              <StatCard icon={Clock} label="Today" value={stats.todayAppointments} color="from-violet-500 to-purple-500" />
              <StatCard icon={Activity} label="Pending" value={stats.pendingAppointments} color="from-amber-500 to-orange-500" />
              <StatCard icon={CheckCircle2} label="Completed" value={stats.completedAppointments} color="from-emerald-500 to-green-500" />
              <StatCard icon={XCircle} label="Cancelled" value={stats.cancelledAppointments} color="from-rose-500 to-pink-500" />
              <StatCard icon={FileText} label="Prescriptions" value={stats.totalPrescriptions} color="from-indigo-500 to-violet-500" />
            </div>

            {/* Completion rate gauge + Patient growth */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Completion rate gauge */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2 className="size-4 text-primary" /> Completion rate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center justify-center py-4">
                    <div className="relative size-40">
                      <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r="42"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 42}`}
                          initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                          animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - (stats.completionRate || 0) / 100) }}
                          transition={{ duration: 1.2, ease: 'easeOut' }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-gradient-medical">{stats.completionRate || 0}%</span>
                        <span className="text-xs text-muted-foreground mt-1">completed</span>
                      </div>
                    </div>
                    <p className="mt-4 text-center text-xs text-muted-foreground">
                      {stats.completedAppointments} completed of {stats.completedAppointments + stats.cancelledAppointments + stats.rejectedAppointments} resolved appointments
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Patient growth chart */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Users className="size-4 text-primary" /> Patient growth — last 6 months
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={patientGrowth}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.3 }} />
                      <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} name="New patients" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <TrendingUp className="size-4 text-primary" /> Appointments — last 7 days
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                      <Line type="monotone" dataKey="count" stroke="#0d9488" strokeWidth={2.5} dot={{ r: 4, fill: '#0d9488' }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="size-4 text-primary" /> Appointment status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} label={(e: any) => e.value > 0 ? e.name : ''}>
                        {statusData.map((s, i) => (
                          <Cell key={i} fill={s.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Stethoscope className="size-4 text-primary" /> Doctors by specialty
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={specialtyDistribution} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={100} />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                      {specialtyDistribution.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Top doctors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Award className="size-4 text-primary" /> Top-rated doctors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {topDoctors.map((d, i) => (
                    <motion.div
                      key={d.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-4 rounded-xl border bg-card p-3 hover:shadow-md transition-shadow"
                    >
                      <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">{i + 1}</span>
                      <Avatar src={d.avatarUrl} name={d.name} size={44} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{d.name}</p>
                        <p className="text-xs text-muted-foreground">{d.specialty} · {d.patients.toLocaleString()} patients</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1.5">
                          <Stars rating={d.rating} size={14} />
                          <span className="text-sm font-bold">{d.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <UserManagement />
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            <AdminServicesTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function UserManagement() {
  const qc = useQueryClient()
  const [role, setRole] = useState('DOCTOR')
  const [search, setSearch] = useState('')
  const [toggling, setToggling] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', role, search],
    queryFn: () => api.getAdminUsers(role, search),
  })
  const users = data?.users ?? []

  const toggle = async (doctorId: string, currentlyActive: boolean) => {
    setToggling(doctorId)
    try {
      const r = await api.toggleDoctorActive(doctorId, currentlyActive ? 'deactivate' : 'activate')
      toast.success(r.active ? 'Doctor activated' : 'Doctor deactivated')
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setToggling(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCog className="size-4 text-primary" /> User management
        </CardTitle>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All users</SelectItem>
              <SelectItem value="DOCTOR">Doctors</SelectItem>
              <SelectItem value="PATIENT">Patients</SelectItem>
              <SelectItem value="ADMIN">Admins</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">No users found.</div>
        ) : (
          <div className="space-y-2">
            {users.map((u) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-center"
              >
                <Avatar src={u.avatarUrl} name={`${u.firstName} ${u.lastName}`} size={44} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold truncate">{u.firstName} {u.lastName}</p>
                    <span className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
                      u.role === 'ADMIN' ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300' :
                      u.role === 'DOCTOR' ? 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300' :
                      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    )}>
                      {u.role.toLowerCase()}
                    </span>
                    {u.doctor && (
                      <span className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-medium',
                        u.doctor.active
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                      )}>
                        {u.doctor.active ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Mail className="size-3" /> {u.email}</span>
                    {u.phone && <span className="flex items-center gap-1"><Phone className="size-3" /> {u.phone}</span>}
                    {u.doctor && <span>{u.doctor.specialty} · {u.doctor.experienceYears}y exp · {u.doctor.totalPatients} patients</span>}
                    {u.patient && u.patient.age && <span>{u.patient.age} yrs · {u.patient.gender}</span>}
                  </div>
                  {u.doctor && (
                    <div className="mt-1 flex items-center gap-1">
                      <Stars rating={u.doctor.rating} size={11} />
                      <span className="text-xs text-muted-foreground">{u.doctor.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  Joined {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </div>
                {u.doctor && (
                  <Button
                    size="sm"
                    variant={u.doctor.active ? 'outline' : 'default'}
                    onClick={() => toggle(u.doctor!.id, u.doctor!.active)}
                    disabled={toggling === u.doctor!.id}
                    className={cn('gap-1.5 shrink-0', !u.doctor.active && 'gradient-medical text-white')}
                  >
                    {toggling === u.doctor!.id && <Loader2 className="size-3.5 animate-spin" />}
                    {u.doctor.active ? 'Deactivate' : 'Activate'}
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: number; sub?: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm hover:shadow-medical transition-shadow"
    >
      <div className={`absolute -right-6 -top-6 size-20 rounded-full bg-gradient-to-br ${color} opacity-15`} />
      <div className={`relative inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-md`}>
        <Icon className="size-5" />
      </div>
      <p className="relative mt-3 text-2xl font-bold">{value.toLocaleString()}</p>
      <p className="relative text-xs text-muted-foreground">{label}</p>
      {sub && <p className="relative text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">{sub}</p>}
    </motion.div>
  )
}
