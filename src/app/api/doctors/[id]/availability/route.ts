import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { parseJson } from '@/lib/constants'

function generateTimeSlots(start: string, end: string, intervalMin = 30): string[] {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const slots: string[] = []
  let cur = sh * 60 + sm
  const eMin = eh * 60 + em
  while (cur < eMin) {
    const h = Math.floor(cur / 60)
    const m = cur % 60
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    cur += intervalMin
  }
  return slots
}

// GET availability for a doctor in a date range
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const { searchParams } = new URL(req.url)
  const month = searchParams.get('month') // YYYY-MM

  const doctor = await db.doctor.findUnique({ where: { id: id } })
  if (!doctor) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const workingHours = parseJson<Record<string, { start: string; end: string } | null>>(doctor.workingHours, {})
  const dayMap: Record<string, string> = { 0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' }

  // Build the month's dates
  const now = new Date()
  const year = month ? Number(month.split('-')[0]) : now.getFullYear()
  const mon = month ? Number(month.split('-')[1]) - 1 : now.getMonth()
  const firstDay = new Date(year, mon, 1)
  const lastDay = new Date(year, mon + 1, 0)

  const dates: { date: string; available: boolean; slots: string[]; reason?: string }[] = []
  const unavailable = await db.doctorUnavailableDate.findMany({
    where: { doctorId: id, date: { gte: formatDate(firstDay), lte: formatDate(lastDay) } },
  })
  const unavailMap = new Map(unavailable.map((u) => [u.date, u.reason]))

  const existingAvail = await db.doctorAvailability.findMany({
    where: { doctorId: id, date: { gte: formatDate(firstDay), lte: formatDate(lastDay) } },
  })
  const availMap = new Map(existingAvail.map((a) => [a.date, parseJson<string[]>(a.timeSlots, [])]))

  // booked appointments
  const booked = await db.appointment.findMany({
    where: {
      doctorId: id,
      date: { gte: formatDate(firstDay), lte: formatDate(lastDay) },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    select: { date: true, timeSlot: true },
  })
  const bookedSet = new Set(booked.map((b) => `${b.date}|${b.timeSlot}`))

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, mon, d)
    const dateStr = formatDate(date)
    const dow = dayMap[date.getDay().toString()]
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const isPast = date < today

    if (isPast) {
      dates.push({ date: dateStr, available: false, slots: [] })
      continue
    }
    if (unavailMap.has(dateStr)) {
      dates.push({ date: dateStr, available: false, slots: [], reason: unavailMap.get(dateStr) || 'Unavailable' })
      continue
    }
    const wh = workingHours[dow]
    if (!wh) {
      dates.push({ date: dateStr, available: false, slots: [], reason: 'Off day' })
      continue
    }
    // Use explicitly-set slots if available, else generate from working hours
    let slots = availMap.get(dateStr) || generateTimeSlots(wh.start, wh.end)
    // remove booked slots
    slots = slots.filter((s) => !bookedSet.has(`${dateStr}|${s}`))
    dates.push({ date: dateStr, available: slots.length > 0, slots })
  }

  return NextResponse.json({ availability: dates })
}

function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// POST - doctor sets custom slots for a date
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const body = await req.json()
  const { date, slots } = body as { date: string; slots: string[] }

  const existing = await db.doctorAvailability.findUnique({ where: { doctorId_date: { doctorId: id, date } } })
  if (existing) {
    await db.doctorAvailability.update({ where: { id: existing.id }, data: { timeSlots: JSON.stringify(slots) } })
  } else {
    await db.doctorAvailability.create({ data: { doctorId: id, date, timeSlots: JSON.stringify(slots) } })
  }
  return NextResponse.json({ ok: true })
}

// DELETE - clear slots for a date (mark unavailable)
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date')
  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })

  await db.doctorAvailability.deleteMany({ where: { doctorId: id, date } })
  return NextResponse.json({ ok: true })
}
