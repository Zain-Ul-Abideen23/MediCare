import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

// GET prescription by appointment ID
export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const appointmentId = searchParams.get('appointmentId')
  if (!appointmentId) return NextResponse.json({ error: 'appointmentId required' }, { status: 400 })

  const appt = await db.appointment.findUnique({ where: { id: appointmentId } })
  if (!appt) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  // Only patient, doctor, or admin can view
  if (user.role === 'PATIENT' && appt.patientId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (user.role === 'DOCTOR' && user.doctor?.id !== appt.doctorId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const prescription = await db.prescription.findUnique({ where: { appointmentId } })
  if (!prescription) return NextResponse.json({ prescription: null })
  return NextResponse.json({
    prescription: {
      ...prescription,
      medications: JSON.parse(prescription.medications || '[]'),
    },
  })
}

const createSchema = z.object({
  appointmentId: z.string(),
  diagnosis: z.string().min(3, 'Diagnosis is required'),
  medications: z.array(z.object({
    name: z.string().min(1),
    dosage: z.string().min(1),
    frequency: z.string().min(1),
    duration: z.string().min(1),
  })).min(1, 'At least one medication is required'),
  instructions: z.string().optional(),
  followUp: z.string().optional(),
})

// POST - create or update prescription (doctor only)
export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'DOCTOR') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid data', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const d = parsed.data

  const appt = await db.appointment.findUnique({ where: { id: d.appointmentId }, include: { patient: true } })
  if (!appt) return NextResponse.json({ error: 'Appointment not found' }, { status: 404 })
  if (user.doctor?.id !== appt.doctorId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (appt.status !== 'COMPLETED') return NextResponse.json({ error: 'Can only prescribe for completed appointments' }, { status: 400 })

  const existing = await db.prescription.findUnique({ where: { appointmentId: d.appointmentId } })
  let prescription
  if (existing) {
    prescription = await db.prescription.update({
      where: { id: existing.id },
      data: {
        diagnosis: d.diagnosis,
        medications: JSON.stringify(d.medications),
        instructions: d.instructions || null,
        followUp: d.followUp || null,
      },
    })
  } else {
    prescription = await db.prescription.create({
      data: {
        appointmentId: d.appointmentId,
        diagnosis: d.diagnosis,
        medications: JSON.stringify(d.medications),
        instructions: d.instructions || null,
        followUp: d.followUp || null,
      },
    })
    // Notify patient
    await db.notification.create({
      data: {
        userId: appt.patientId,
        title: 'Prescription added',
        message: `Dr. ${user.firstName} ${user.lastName} has added a prescription to your appointment ${appt.appointmentNo}.`,
        type: 'APPOINTMENT',
        meta: JSON.stringify({ appointmentId: appt.id, prescriptionId: prescription.id }),
      },
    })
  }

  return NextResponse.json({ prescription })
}
