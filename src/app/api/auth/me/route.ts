import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ user: null })
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      role: user.role,
      doctorId: user.doctor?.id ?? null,
      doctorActive: user.doctor?.active ?? null,
      patientId: user.patient?.id ?? null,
      patient: user.patient,
      doctor: user.doctor
        ? {
            id: user.doctor.id,
            specialty: user.doctor.specialty,
            active: user.doctor.active,
          }
        : null,
    },
  })
}
