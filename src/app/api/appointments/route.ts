import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { APPOINTMENT_STATUS, generateAppointmentNo, parseJson } from '@/lib/constants'

const createSchema = z.object({
  doctorId: z.string(),
  serviceId: z.string(),
  date: z.string(), // YYYY-MM-DD
  timeSlot: z.string(), // HH:mm
  consultationType: z.enum(['online', 'clinic']),
  reason: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const scope = searchParams.get('scope') // patient | doctor | all
  const status = searchParams.get('status')

  const where: Record<string, unknown> = {}
  if (scope === 'patient') where.patientId = user.id
  else if (scope === 'doctor' && user.doctor) where.doctorId = user.doctor.id
  else if (scope === 'all' && user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  else if (!scope) {
    if (user.role === 'PATIENT') where.patientId = user.id
    else if (user.role === 'DOCTOR' && user.doctor) where.doctorId = user.doctor.id
  }
  if (status && status !== 'all') where.status = status

  const appts = await db.appointment.findMany({
    where,
    include: {
      patient: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, avatarUrl: true } },
      doctor: {
        include: {
          user: { select: { firstName: true, lastName: true, avatarUrl: true, email: true, phone: true } },
        },
      },
      service: true,
      review: true,
      prescription: true,
      _count: { select: { messages: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({
    appointments: appts.map((a) => ({
      id: a.id,
      appointmentNo: a.appointmentNo,
      date: a.date,
      timeSlot: a.timeSlot,
      consultationType: a.consultationType,
      status: a.status,
      reason: a.reason,
      doctorNote: a.doctorNote,
      cancelReason: a.cancelReason,
      cancelledBy: a.cancelledBy,
      createdAt: a.createdAt,
      hasReview: !!a.review,
      hasPrescription: !!a.prescription,
      messageCount: a._count.messages,
      patient: {
        id: a.patient.id,
        name: `${a.patient.firstName} ${a.patient.lastName}`,
        email: a.patient.email,
        phone: a.patient.phone,
        avatarUrl: a.patient.avatarUrl,
      },
      doctor: {
        id: a.doctor.id,
        name: `${a.doctor.user.firstName} ${a.doctor.user.lastName}`,
        specialty: a.doctor.specialty,
        avatarUrl: a.doctor.user.avatarUrl,
        email: a.doctor.user.email,
        phone: a.doctor.user.phone,
        clinicAddress: a.doctor.clinicAddress,
      },
      service: a.service,
    })),
  })
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Please sign in to book' }, { status: 401 })
  if (user.role !== 'PATIENT') return NextResponse.json({ error: 'Only patients can book appointments' }, { status: 403 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid data', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const { doctorId, serviceId, date, timeSlot, consultationType, reason } = parsed.data

  // Validate doctor + service
  const doctor = await db.doctor.findUnique({ where: { id: doctorId }, include: { user: true } })
  if (!doctor || !doctor.active) return NextResponse.json({ error: 'Doctor not available' }, { status: 400 })
  const service = await db.service.findUnique({ where: { id: serviceId } })
  if (!service) return NextResponse.json({ error: 'Service not found' }, { status: 400 })

  // Check no double booking
  const conflict = await db.appointment.findFirst({
    where: { doctorId, date, timeSlot, status: { in: ['PENDING', 'CONFIRMED'] } },
  })
  if (conflict) return NextResponse.json({ error: 'This slot was just taken. Please pick another.' }, { status: 409 })

  // Check unavailable
  const unavail = await db.doctorUnavailableDate.findUnique({ where: { doctorId_date: { doctorId, date } } })
  if (unavail) return NextResponse.json({ error: 'Doctor is unavailable on this date' }, { status: 400 })

  const appt = await db.appointment.create({
    data: {
      appointmentNo: generateAppointmentNo(),
      patientId: user.id,
      doctorId,
      serviceId,
      date,
      timeSlot,
      consultationType,
      reason,
      status: APPOINTMENT_STATUS.PENDING,
    },
    include: { doctor: { include: { user: true } }, service: true },
  })

  // Notify doctor
  await db.notification.create({
    data: {
      userId: doctor.user.id,
      title: 'New appointment request',
      message: `${user.firstName} ${user.lastName} booked ${service.name} on ${date} at ${timeSlot}.`,
      type: 'APPOINTMENT',
      meta: JSON.stringify({ appointmentId: appt.id }),
    },
  })
  // Notify patient
  await db.notification.create({
    data: {
      userId: user.id,
      title: 'Appointment requested',
      message: `Your appointment with Dr. ${doctor.user.lastName} on ${date} at ${timeSlot} is pending confirmation. Number: ${appt.appointmentNo}`,
      type: 'APPOINTMENT',
      meta: JSON.stringify({ appointmentId: appt.id }),
    },
  })
  // Activity log
  await db.activityLog.create({
    data: { userId: user.id, action: 'APPOINTMENT_BOOKED', detail: `Booked ${service.name} with Dr. ${doctor.user.lastName}` },
  })

  return NextResponse.json({ appointment: appt })
}
