import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { APPOINTMENT_STATUS } from '@/lib/constants'

const updateSchema = z.object({
  action: z.enum(['confirm', 'reject', 'cancel', 'complete', 'reschedule']),
  doctorNote: z.string().optional(),
  cancelReason: z.string().optional(),
  newDate: z.string().optional(),
  newTime: z.string().optional(),
})

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  const { action, doctorNote, cancelReason, newDate, newTime } = parsed.data

  const appt = await db.appointment.findUnique({
    where: { id },
    include: { doctor: { include: { user: true } }, patient: true, service: true },
  })
  if (!appt) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isDoctor = user.doctor?.id === appt.doctorId
  const isPatient = user.id === appt.patientId
  const isAdmin = user.role === 'ADMIN'

  let newStatus = appt.status
  let updateData: Record<string, unknown> = {}

  if (action === 'confirm' && (isDoctor || isAdmin)) {
    newStatus = APPOINTMENT_STATUS.CONFIRMED
    updateData.status = newStatus
    updateData.doctorNote = doctorNote
    await db.notification.create({
      data: {
        userId: appt.patientId,
        title: 'Appointment confirmed',
        message: `Your appointment ${appt.appointmentNo} with Dr. ${appt.doctor.user.lastName} on ${appt.date} at ${appt.timeSlot} has been confirmed.`,
        type: 'APPOINTMENT',
        meta: JSON.stringify({ appointmentId: appt.id }),
      },
    })
  } else if (action === 'reject' && (isDoctor || isAdmin)) {
    newStatus = APPOINTMENT_STATUS.REJECTED
    updateData.status = newStatus
    updateData.doctorNote = doctorNote
    updateData.cancelReason = cancelReason
    await db.notification.create({
      data: {
        userId: appt.patientId,
        title: 'Appointment rejected',
        message: `Your appointment ${appt.appointmentNo} was rejected. ${cancelReason ? 'Reason: ' + cancelReason : ''}`,
        type: 'APPOINTMENT',
        meta: JSON.stringify({ appointmentId: appt.id }),
      },
    })
  } else if (action === 'cancel' && (isPatient || isDoctor || isAdmin)) {
    newStatus = APPOINTMENT_STATUS.CANCELLED
    updateData.status = newStatus
    updateData.cancelReason = cancelReason
    updateData.cancelledBy = isPatient ? 'PATIENT' : isDoctor ? 'DOCTOR' : 'ADMIN'
    // notify the other party
    const otherId = isPatient ? appt.doctor.user.id : appt.patientId
    await db.notification.create({
      data: {
        userId: otherId,
        title: 'Appointment cancelled',
        message: `Appointment ${appt.appointmentNo} on ${appt.date} was cancelled by ${updateData.cancelledBy}. ${cancelReason ? 'Reason: ' + cancelReason : ''}`,
        type: 'APPOINTMENT',
        meta: JSON.stringify({ appointmentId: appt.id }),
      },
    })
  } else if (action === 'complete' && (isDoctor || isAdmin)) {
    newStatus = APPOINTMENT_STATUS.COMPLETED
    updateData.status = newStatus
    updateData.doctorNote = doctorNote
    // increment doctor patient count if first completion
    if (appt.status !== APPOINTMENT_STATUS.COMPLETED) {
      await db.doctor.update({ where: { id: appt.doctorId }, data: { totalPatients: { increment: 1 } } })
    }
    await db.notification.create({
      data: {
        userId: appt.patientId,
        title: 'Appointment completed',
        message: `Your appointment ${appt.appointmentNo} has been marked as completed. Please consider leaving a review.`,
        type: 'APPOINTMENT',
        meta: JSON.stringify({ appointmentId: appt.id }),
      },
    })
  } else if (action === 'reschedule' && (isDoctor || isAdmin)) {
    if (!newDate || !newTime) return NextResponse.json({ error: 'newDate and newTime required' }, { status: 400 })
    // check conflict
    const conflict = await db.appointment.findFirst({
      where: { doctorId: appt.doctorId, date: newDate, timeSlot: newTime, status: { in: ['PENDING', 'CONFIRMED'] }, id: { not: appt.id } },
    })
    if (conflict) return NextResponse.json({ error: 'New slot is taken' }, { status: 409 })
    updateData.date = newDate
    updateData.timeSlot = newTime
    updateData.status = APPOINTMENT_STATUS.CONFIRMED
    updateData.doctorNote = doctorNote
    await db.notification.create({
      data: {
        userId: appt.patientId,
        title: 'Appointment rescheduled',
        message: `Your appointment ${appt.appointmentNo} was rescheduled to ${newDate} at ${newTime}.`,
        type: 'APPOINTMENT',
        meta: JSON.stringify({ appointmentId: appt.id }),
      },
    })
  } else {
    return NextResponse.json({ error: 'Not permitted' }, { status: 403 })
  }

  const updated = await db.appointment.update({ where: { id }, data: updateData })
  await db.activityLog.create({
    data: { userId: user.id, action: `APPOINTMENT_${action.toUpperCase()}`, detail: `Appt ${appt.appointmentNo}` },
  })

  return NextResponse.json({ appointment: updated })
}
