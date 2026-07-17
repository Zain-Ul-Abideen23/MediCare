'use client'

import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import {
  Calendar, Users, Star, Activity, TrendingUp, Clock, Video, MapPin, Award,
} from 'lucide-react'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Stars } from '@/components/shared/stars'

export function DoctorAnalyticsTab() {
  const { data, isLoading } = useQuery({
    queryKey: ['doctor-analytics'],
    queryFn: api.getDoctorAnalytics,
  })

  if (isLoading || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const { weeklyTrend, statusDistribution, consultationTypes, ratingTrend, summary } = data

  const hasData = summary.totalAppointments > 0

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard icon={Calendar} label="Total Appointments" value={summary.totalAppointments} color="from-teal-500 to-cyan-500" />
        <SummaryCard icon={Clock} label="Today's" value={summary.todaysCount} color="from-violet-500 to-purple-500" />
        <SummaryCard icon={Users} label="Unique Patients" value={summary.uniquePatients} color="from-emerald-500 to-teal-500" />
        <SummaryCard icon={Star} label="Avg Rating" value={summary.avgRating} sub={`${summary.totalReviews} reviews`} color="from-amber-500 to-orange-500" />
      </div>

      {!hasData ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Activity className="mx-auto size-12 text-muted-foreground/40" />
            <p className="mt-3 text-muted-foreground">No appointment data yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Analytics will appear here once you have appointments.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Weekly trend + Status pie */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="size-4 text-primary" /> Appointments — last 8 weeks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={weeklyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="week" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" angle={-30} textAnchor="end" height={50} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.3 }} />
                    <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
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
                    <Pie
                      data={statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={40}
                      label={(e: any) => e.value > 0 ? `${e.name}: ${e.value}` : ''}
                    >
                      {statusDistribution.map((s, i) => (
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

          {/* Consultation types + Rating trend */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  {consultationTypes.find((c) => c.name === 'online') ? <Video className="size-4 text-primary" /> : <MapPin className="size-4 text-primary" />}
                  Consultation types
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {consultationTypes.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No data yet.</p>
                  ) : (
                    consultationTypes.map((c) => {
                      const total = consultationTypes.reduce((s, x) => s + x.count, 0)
                      const pct = total > 0 ? Math.round((c.count / total) * 100) : 0
                      const isOnline = c.name === 'online'
                      return (
                        <div key={c.name}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="flex items-center gap-2 text-sm font-medium capitalize">
                              {isOnline ? <Video className="size-4 text-violet-500" /> : <MapPin className="size-4 text-emerald-500" />}
                              {c.name}
                            </span>
                            <span className="text-sm text-muted-foreground">{c.count} ({pct}%)</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className={`h-full rounded-full ${isOnline ? 'bg-violet-500' : 'bg-emerald-500'}`}
                            />
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Award className="size-4 text-primary" /> Rating trend (last {ratingTrend.length} reviews)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ratingTrend.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">No reviews yet.</p>
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={ratingTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis dataKey="idx" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                        <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                        <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                        <Line type="monotone" dataKey="rating" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4, fill: '#f59e0b' }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <Stars rating={Number(summary.avgRating)} size={16} />
                      <span className="text-sm font-bold">{summary.avgRating}</span>
                      <span className="text-xs text-muted-foreground">average</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function SummaryCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border bg-card p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className={`absolute -right-4 -top-4 size-16 rounded-full bg-gradient-to-br ${color} opacity-15`} />
      <div className={`relative inline-flex size-9 items-center justify-center rounded-lg bg-gradient-to-br ${color} text-white shadow-md`}>
        <Icon className="size-4.5" />
      </div>
      <p className="relative mt-2 text-2xl font-bold">{value}</p>
      <p className="relative text-xs text-muted-foreground">{label}</p>
      {sub && <p className="relative text-[10px] text-primary font-medium mt-0.5">{sub}</p>}
    </motion.div>
  )
}
