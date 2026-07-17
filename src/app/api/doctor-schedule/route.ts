import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

// GET - list this doctor's unavailable dates
export async function GET() {
  const user = await getCurrentUser()
  if (!user || !user.doctor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const unavail = await db.doctorUnavailableDate.findMany({
    where: { doctorId: user.doctor.id, date: { gte: todayStr } },
    orderBy: { date: 'asc' },
  })

  return NextResponse.json({ unavailable: unavail })
}

const schema = z.object({
  date: z.string(),
  reason: z.string().optional(),
  action: z.enum(['add', 'remove']),
})

// POST - add or remove an unavailable date
export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user || !user.doctor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 })
  const { date, reason, action } = parsed.data

  if (action === 'add') {
    const existing = await db.doctorUnavailableDate.findUnique({
      where: { doctorId_date: { doctorId: user.doctor.id, date } },
    })
    if (!existing) {
      await db.doctorUnavailableDate.create({
        data: { doctorId: user.doctor.id, date, reason: reason || 'Unavailable' },
      })
    }
  } else {
    await db.doctorUnavailableDate.deleteMany({
      where: { doctorId: user.doctor.id, date },
    })
  }

  return NextResponse.json({ ok: true })
}
