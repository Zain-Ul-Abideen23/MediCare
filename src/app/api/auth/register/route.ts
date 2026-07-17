import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { signSession, setSessionCookie } from '@/lib/auth'

const registerSchema = z.object({
  role: z.enum(['PATIENT', 'DOCTOR']),
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().trim().optional().or(z.literal('')),
  gender: z.string().trim().optional().or(z.literal('')),
  age: z.coerce.number().int().min(0).max(150).optional(),
  address: z.string().trim().optional().or(z.literal('')),
  bloodGroup: z.string().trim().optional().or(z.literal('')),
  emergencyContact: z.string().trim().optional().or(z.literal('')),
  medicalNotes: z.string().trim().optional().or(z.literal('')),
  specialty: z.string().trim().optional().or(z.literal('')),
  experienceYears: z.coerce.number().int().min(0).optional(),
  clinicAddress: z.string().trim().optional().or(z.literal('')),
  bio: z.string().trim().optional().or(z.literal('')),
  consultationFee: z.coerce.number().int().min(0).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please provide valid account details', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const data = parsed.data
    const email = data.email.toLowerCase()

    const existingUser = await db.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(data.password, 12)

    const user = await db.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          role: data.role,
          phone: data.phone?.trim() || null,
        },
        include: { patient: true, doctor: true },
      })

      if (data.role === 'PATIENT') {
        await tx.patient.create({
          data: {
            userId: createdUser.id,
            gender: data.gender?.trim() || null,
            age: data.age ?? null,
            address: data.address?.trim() || null,
            bloodGroup: data.bloodGroup?.trim() || null,
            emergencyContact: data.emergencyContact?.trim() || null,
            medicalNotes: data.medicalNotes?.trim() || null,
          },
        })
      }

      if (data.role === 'DOCTOR') {
        await tx.doctor.create({
          data: {
            userId: createdUser.id,
            specialty: data.specialty?.trim() || 'General Physician',
            qualifications: JSON.stringify([]),
            expertise: JSON.stringify([]),
            experienceYears: data.experienceYears ?? 0,
            languages: JSON.stringify(['English']),
            bio: data.bio?.trim() || 'New doctor joining MediCare.',
            clinicAddress: data.clinicAddress?.trim() || 'To be updated',
            consultationFee: data.consultationFee ?? 0,
            active: false,
            certificateUrls: JSON.stringify([]),
            workingHours: JSON.stringify({ mon: { start: '09:00', end: '17:00' }, tue: { start: '09:00', end: '17:00' }, wed: { start: '09:00', end: '17:00' }, thu: { start: '09:00', end: '17:00' }, fri: { start: '09:00', end: '15:00' }, sat: null, sun: null }),
          },
        })
      }

      return tx.user.findUniqueOrThrow({
        where: { id: createdUser.id },
        include: { patient: true, doctor: true },
      })
    })

    const token = await signSession({ userId: user.id, role: user.role, email: user.email })
    await setSessionCookie(token)

    return NextResponse.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      doctorId: user.doctor?.id ?? null,
      doctorActive: user.doctor?.active ?? null,
      patientId: user.patient?.id ?? null,
    })
  } catch (error) {
    console.error('[register] error', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
