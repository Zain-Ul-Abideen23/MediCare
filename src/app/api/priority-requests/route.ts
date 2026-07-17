import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { PRIORITY_STATUS } from '@/lib/constants'

const createSchema = z.object({
  doctorId: z.string(),
  reason: z.string().min(5, 'Please describe your reason (min 5 characters)'),
  preferredDate: z.string(),
  preferredTime: z.string(),
  urgencyLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
})

export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const scope = searchParams.get('scope') || 'patient'

  const where: Record<string, unknown> = {}
  if (scope === 'patient') where.patientId = user.id
  else if (scope === 'doctor' && user.doctor) where.doctorId = user.doctor.id
  else if (scope === 'all' && user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const reqs = await db.priorityRequest.findMany({
    where,
    include: {
      patient: { select: { firstName: true, lastName: true, email: true, phone: true, avatarUrl: true } },
      doctor: { include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({
    requests: reqs.map((r) => ({
      ...r,
      patientName: `${r.patient.firstName} ${r.patient.lastName}`,
      patientEmail: r.patient.email,
      patientPhone: r.patient.phone,
      patientAvatar: r.patient.avatarUrl,
      doctorName: `Dr. ${r.doctor.user.firstName} ${r.doctor.user.lastName}`,
    })),
  })
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Please sign in' }, { status: 401 })
  if (user.role !== 'PATIENT') return NextResponse.json({ error: 'Only patients can request priority appointments' }, { status: 403 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid data', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  const data = parsed.data

  const doctor = await db.doctor.findUnique({ where: { id: data.doctorId }, include: { user: true } })
  if (!doctor) return NextResponse.json({ error: 'Doctor not found' }, { status: 404 })

  const pr = await db.priorityRequest.create({
    data: {
      patientId: user.id,
      doctorId: data.doctorId,
      reason: data.reason,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      urgencyLevel: data.urgencyLevel,
      status: PRIORITY_STATUS.PENDING,
    },
  })

  await db.notification.create({
    data: {
      userId: doctor.user.id,
      title: 'Priority appointment request',
      message: `${user.firstName} ${user.lastName} requested an urgent appointment. Urgency: ${data.urgencyLevel}.`,
      type: 'PRIORITY',
      meta: JSON.stringify({ priorityRequestId: pr.id }),
    },
  })
  await db.notification.create({
    data: {
      userId: user.id,
      title: 'Priority request submitted',
      message: `Your priority request for Dr. ${doctor.user.lastName} was submitted. Note: Priority appointments may incur additional consultation charges (payment not handled here).`,
      type: 'PRIORITY',
      meta: JSON.stringify({ priorityRequestId: pr.id }),
    },
  })

  return NextResponse.json({ request: pr })
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const { id, action, doctorNote } = body as { id: string; action: 'approve' | 'reject' | 'reschedule'; doctorNote?: string }

  const pr = await db.priorityRequest.findUnique({ where: { id }, include: { patient: true, doctor: { include: { user: true } } } })
  if (!pr) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isDoctor = user.doctor?.id === pr.doctorId
  const isAdmin = user.role === 'ADMIN'
  if (!isDoctor && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  let status = pr.status
  if (action === 'approve') status = PRIORITY_STATUS.APPROVED
  else if (action === 'reject') status = PRIORITY_STATUS.REJECTED
  else if (action === 'reschedule') status = PRIORITY_STATUS.RESCHEDULED

  const updated = await db.priorityRequest.update({ where: { id }, data: { status, doctorNote } })
  await db.notification.create({
    data: {
      userId: pr.patientId,
      title: `Priority request ${status.toLowerCase()}`,
      message: `Your priority request for Dr. ${pr.doctor.user.lastName} was ${status.toLowerCase()}. ${doctorNote || ''}`,
      type: 'PRIORITY',
      meta: JSON.stringify({ priorityRequestId: pr.id }),
    },
  })
  return NextResponse.json({ request: updated })
}
