import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

// GET messages for an appointment
export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const appointmentId = searchParams.get('appointmentId')
  const requestedUserId = searchParams.get('userId')
  if (!appointmentId) return NextResponse.json({ error: 'appointmentId required' }, { status: 400 })
  if (requestedUserId && requestedUserId !== user.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const appt = await db.appointment.findUnique({ where: { id: appointmentId } })
  if (!appt) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (user.role === 'PATIENT' && appt.patientId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (user.role === 'DOCTOR' && user.doctor?.id !== appt.doctorId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const messages = await db.message.findMany({
    where: { appointmentId },
    orderBy: { createdAt: 'asc' },
    include: { sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, role: true } } },
  })

  // Mark messages from the other party as read
  const otherId = user.role === 'PATIENT' ? appt.doctor.userId : appt.patientId
  await db.message.updateMany({
    where: { appointmentId, senderId: { not: user.id }, read: false },
    data: { read: true },
  })

  return NextResponse.json({
    messages: messages.map((m) => ({
      id: m.id,
      content: m.content,
      createdAt: m.createdAt,
      senderId: m.senderId,
      isMine: m.senderId === user.id,
      senderName: `${m.sender.firstName} ${m.sender.lastName}`,
      senderAvatar: m.sender.avatarUrl,
      senderRole: m.sender.role,
    })),
  })
}

const sendSchema = z.object({
  appointmentId: z.string(),
  content: z.string().min(1, 'Message cannot be empty').max(1000),
  userId: z.string().optional(),
})

// POST - send a message
export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const parsed = sendSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  const { appointmentId, content, userId } = parsed.data
  if (userId && userId !== user.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const appt = await db.appointment.findUnique({ where: { id: appointmentId }, include: { doctor: { include: { user: true } } } })
  if (!appt) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (user.role === 'PATIENT' && appt.patientId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (user.role === 'DOCTOR' && user.doctor?.id !== appt.doctorId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  // Only allow messaging for confirmed/completed appointments
  if (!['CONFIRMED', 'COMPLETED'].includes(appt.status)) {
    return NextResponse.json({ error: 'Messaging is available for confirmed or completed appointments' }, { status: 400 })
  }

  const message = await db.message.create({
    data: {
      appointmentId,
      senderId: user.id,
      content: content.trim(),
    },
    include: { sender: { select: { firstName: true, lastName: true, avatarUrl: true, role: true } } },
  })

  // Notify the other party
  const recipientId = user.role === 'PATIENT' ? appt.doctor.user.id : appt.patientId
  const senderName = `${user.firstName} ${user.lastName}`
  await db.notification.create({
    data: {
      userId: recipientId,
      title: 'New message',
      message: `${senderName}: ${content.trim().slice(0, 80)}${content.length > 80 ? '…' : ''}`,
      type: 'APPOINTMENT',
      meta: JSON.stringify({ appointmentId, messageId: message.id }),
    },
  })

  return NextResponse.json({
    message: {
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      senderId: message.senderId,
      isMine: true,
      senderName: `${message.sender.firstName} ${message.sender.lastName}`,
      senderAvatar: message.sender.avatarUrl,
      senderRole: message.sender.role,
    },
  })
}
