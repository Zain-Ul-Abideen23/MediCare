import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

const createSchema = z.object({
  doctorId: z.string(),
  appointmentId: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
  const { doctorId, appointmentId, rating, comment } = parsed.data

  // If appointmentId, ensure completed and owned
  if (appointmentId) {
    const appt = await db.appointment.findUnique({ where: { id: appointmentId } })
    if (!appt || appt.patientId !== user.id) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
    if (appt.status !== 'COMPLETED') return NextResponse.json({ error: 'Can only review completed appointments' }, { status: 400 })
  }

  const review = await db.review.create({
    data: { patientId: user.id, doctorId, appointmentId, rating, comment },
  })

  // update doctor aggregate rating
  const agg = await db.review.aggregate({ where: { doctorId }, _avg: { rating: true }, _count: true })
  await db.doctor.update({
    where: { id: doctorId },
    data: {
      rating: Math.round((agg._avg.rating || 0) * 10) / 10,
      totalReviews: agg._count,
    },
  })

  return NextResponse.json({ review })
}
