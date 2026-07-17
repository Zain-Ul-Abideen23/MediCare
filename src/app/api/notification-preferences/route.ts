import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let prefs = await db.notificationPreference.findUnique({ where: { userId: user.id } })
  if (!prefs) {
    prefs = await db.notificationPreference.create({ data: { userId: user.id } })
  }
  return NextResponse.json({ prefs })
}

const updateSchema = z.object({
  appointmentAlerts: z.boolean().optional(),
  priorityAlerts: z.boolean().optional(),
  reviewReminders: z.boolean().optional(),
  scheduleChanges: z.boolean().optional(),
  systemUpdates: z.boolean().optional(),
})

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 })

  const data = parsed.data
  let prefs = await db.notificationPreference.findUnique({ where: { userId: user.id } })
  if (!prefs) {
    prefs = await db.notificationPreference.create({ data: { userId: user.id, ...data } })
  } else {
    prefs = await db.notificationPreference.update({ where: { id: prefs.id }, data })
  }
  return NextResponse.json({ prefs })
}
