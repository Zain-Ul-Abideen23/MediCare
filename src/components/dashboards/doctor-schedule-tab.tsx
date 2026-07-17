'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Calendar, ChevronLeft, ChevronRight, X, Plus, Loader2, Clock,
  CalendarOff, CalendarCheck, Info,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const DOW_HEAD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function DoctorScheduleTab() {
  const { user } = useAppStore()
  const qc = useQueryClient()
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [toggling, setToggling] = useState<string | null>(null)

  const baseDate = new Date()
  baseDate.setDate(1)
  baseDate.setMonth(baseDate.getMonth() + monthOffset)
  const monthStr = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}`

  const { data: availData } = useQuery({
    queryKey: ['availability', user?.doctorId, monthStr],
    queryFn: () => api.getAvailability(user!.doctorId!, monthStr),
    enabled: !!user?.doctorId,
  })
  const availability = availData?.availability ?? []

  const { data: unavailData } = useQuery({
    queryKey: ['doctor-schedule'],
    queryFn: api.getDoctorSchedule,
  })
  const unavailable = unavailData?.unavailable ?? []
  const unavailSet = new Set(unavailable.map((u) => u.date))
  const unavailMap = new Map(unavailable.map((u) => [u.date, u.reason]))

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const canGoPrev = monthOffset > 0 || (baseDate.getFullYear() === today.getFullYear() && baseDate.getMonth() === today.getMonth())

  const toggleDate = async (date: string, currentlyUnavail: boolean) => {
    setToggling(date)
    try {
      if (currentlyUnavail) {
        await api.toggleUnavailableDate(date, 'remove')
        toast.success('Date marked available')
      } else {
        await api.toggleUnavailableDate(date, 'add', reason || 'Unavailable')
        toast.success('Date marked unavailable')
        setReason('')
      }
      qc.invalidateQueries({ queryKey: ['doctor-schedule'] })
      qc.invalidateQueries({ queryKey: ['availability'] })
    } catch (e: any) {
      toast.error(e.message || 'Failed')
    } finally {
      setToggling(null)
    }
  }

  const upcomingUnavail = unavailable
    .filter((u) => new Date(u.date + 'T00:00:00') >= today)
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Calendar */}
      <div className="lg:col-span-2">
        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 font-semibold">
                  <Calendar className="size-4 text-primary" /> Manage availability
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">Click a date to mark it unavailable (e.g. vacation, holiday).</p>
              </div>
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

            <div className="mb-1 grid grid-cols-7 gap-1.5">
              {DOW_HEAD.map((d) => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: new Date(baseDate.getFullYear(), baseDate.getMonth(), 1).getDay() }).map((_, i) => (
                <div key={`b${i}`} />
              ))}
              {availability.map((day) => {
                const d = new Date(day.date + 'T00:00:00')
                const isUnavail = unavailSet.has(day.date)
                const isSel = day.date === selectedDate
                const isToday = day.date === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
                return (
                  <motion.button
                    key={day.date}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setSelectedDate(day.date); if (isUnavail) setReason(unavailMap.get(day.date) || '') }}
                    className={cn(
                      'relative aspect-square rounded-lg text-sm font-medium transition-all border',
                      isSel && 'ring-2 ring-primary ring-offset-1',
                      isUnavail
                        ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-900'
                        : day.available
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100'
                          : 'bg-muted/30 text-muted-foreground border-border',
                      isToday && 'ring-1 ring-primary/40'
                    )}
                    title={isUnavail ? `Unavailable: ${unavailMap.get(day.date)}` : day.available ? `${day.slots.length} slots` : 'Off day'}
                  >
                    {d.getDate()}
                    {isUnavail && <X className="absolute right-0.5 top-0.5 size-2.5" />}
                    {day.available && !isUnavail && day.slots.length > 0 && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 size-1 rounded-full bg-emerald-500" />
                    )}
                  </motion.button>
                )
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t pt-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-300" /> Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded bg-rose-100 dark:bg-rose-950/40 border border-rose-300" /> Unavailable
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded bg-muted/30 border border-border" /> Off day
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Side panel: selected date actions + list */}
      <div className="space-y-4">
        {selectedDate ? (
          <Card>
            <CardContent className="pt-6">
              <h3 className="flex items-center gap-2 font-semibold mb-1">
                <CalendarCheck className="size-4 text-primary" />
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h3>
              {unavailSet.has(selectedDate) ? (
                <div className="mt-3 space-y-3">
                  <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 p-3 text-sm border border-rose-200 dark:border-rose-900">
                    <p className="font-medium text-rose-700 dark:text-rose-300">Marked unavailable</p>
                    {unavailMap.get(selectedDate) && <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">{unavailMap.get(selectedDate)}</p>}
                  </div>
                  <Button
                    onClick={() => toggleDate(selectedDate, true)}
                    disabled={toggling === selectedDate}
                    className="w-full gradient-medical text-white gap-2"
                  >
                    {toggling === selectedDate ? <Loader2 className="size-4 animate-spin" /> : <CalendarCheck className="size-4" />}
                    Mark as available
                  </Button>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <p className="text-sm text-muted-foreground">Mark this date as unavailable to block new bookings.</p>
                  <div>
                    <Label className="mb-1.5">Reason (optional)</Label>
                    <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Vacation, holiday, sick leave…" />
                  </div>
                  <Button
                    onClick={() => toggleDate(selectedDate, false)}
                    disabled={toggling === selectedDate}
                    variant="outline"
                    className="w-full gap-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-rose-300"
                  >
                    {toggling === selectedDate ? <Loader2 className="size-4 animate-spin" /> : <CalendarOff className="size-4" />}
                    Mark unavailable
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <Info className="mx-auto size-8 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">Select a date from the calendar to manage its availability.</p>
            </CardContent>
          </Card>
        )}

        {/* Upcoming unavailable list */}
        <Card>
          <CardContent className="pt-6">
            <h3 className="flex items-center gap-2 font-semibold mb-3">
              <CalendarOff className="size-4 text-rose-500" /> Upcoming blocked dates
            </h3>
            {upcomingUnavail.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No blocked dates.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin">
                {upcomingUnavail.map((u) => (
                  <div key={u.id} className="flex items-center justify-between gap-2 rounded-lg border bg-card p-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {new Date(u.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      {u.reason && <p className="text-xs text-muted-foreground truncate">{u.reason}</p>}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleDate(u.date, true)}
                      disabled={toggling === u.date}
                      className="size-8 p-0 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                    >
                      {toggling === u.date ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
