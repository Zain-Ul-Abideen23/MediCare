import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

const profileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
  // patient-only
  gender: z.string().optional().nullable(),
  age: z.coerce.number().int().min(0).max(150).optional().nullable(),
  address: z.string().optional().nullable(),
  bloodGroup: z.string().optional().nullable(),
  emergencyContact: z.string().optional().nullable(),
  medicalNotes: z.string().optional().nullable(),
  // doctor-only
  bio: z.string().optional(),
  clinicAddress: z.string().optional(),
  consultationFee: z.coerce.number().int().min(0).optional(),
  languages: z.array(z.string()).optional(),
  expertise: z.array(z.string()).optional(),
})

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      role: user.role,
      patient: user.patient,
      doctor: user.doctor
        ? {
            id: user.doctor.id,
            specialty: user.doctor.specialty,
            bio: user.doctor.bio,
            clinicAddress: user.doctor.clinicAddress,
            consultationFee: user.doctor.consultationFee,
            languages: JSON.parse(user.doctor.languages || '[]'),
            expertise: JSON.parse(user.doctor.expertise || '[]'),
            qualifications: JSON.parse(user.doctor.qualifications || '[]'),
          }
        : null,
    },
  })
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = profileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid data', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const d = parsed.data

  const userData: Record<string, unknown> = {}
  if (d.firstName !== undefined) userData.firstName = d.firstName
  if (d.lastName !== undefined) userData.lastName = d.lastName
  if (d.phone !== undefined) userData.phone = d.phone ?? null
  if (d.avatarUrl !== undefined) userData.avatarUrl = d.avatarUrl ?? null

  if (Object.keys(userData).length > 0) {
    await db.user.update({ where: { id: user.id }, data: userData })
  }

  if (user.role === 'PATIENT' && user.patient) {
    const patientData: Record<string, unknown> = {}
    if (d.gender !== undefined) patientData.gender = d.gender
    if (d.age !== undefined) patientData.age = d.age
    if (d.address !== undefined) patientData.address = d.address
    if (d.bloodGroup !== undefined) patientData.bloodGroup = d.bloodGroup
    if (d.emergencyContact !== undefined) patientData.emergencyContact = d.emergencyContact
    if (d.medicalNotes !== undefined) patientData.medicalNotes = d.medicalNotes
    if (Object.keys(patientData).length > 0) {
      await db.patient.update({ where: { id: user.patient.id }, data: patientData })
    }
  }

  if (user.role === 'DOCTOR' && user.doctor) {
    const doctorData: Record<string, unknown> = {}
    if (d.bio !== undefined) doctorData.bio = d.bio
    if (d.clinicAddress !== undefined) doctorData.clinicAddress = d.clinicAddress
    if (d.consultationFee !== undefined) doctorData.consultationFee = d.consultationFee
    if (d.languages !== undefined) doctorData.languages = JSON.stringify(d.languages)
    if (d.expertise !== undefined) doctorData.expertise = JSON.stringify(d.expertise)
    if (Object.keys(doctorData).length > 0) {
      await db.doctor.update({ where: { id: user.doctor.id }, data: doctorData })
    }
  }

  return NextResponse.json({ ok: true })
}
