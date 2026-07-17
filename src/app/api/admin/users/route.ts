import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { parseJson } from '@/lib/constants'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const role = searchParams.get('role') || 'all'
  const search = searchParams.get('search') || ''

  const where: Record<string, unknown> = {}
  if (role !== 'all') where.role = role
  if (search) {
    where.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
    ]
  }

  const users = await db.user.findMany({
    where,
    include: { patient: true, doctor: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      avatarUrl: u.avatarUrl,
      role: u.role,
      createdAt: u.createdAt,
      doctor: u.doctor
        ? {
            id: u.doctor.id,
            specialty: u.doctor.specialty,
            active: u.doctor.active,
            rating: u.doctor.rating,
            totalPatients: u.doctor.totalPatients,
            experienceYears: u.doctor.experienceYears,
          }
        : null,
      patient: u.patient ? { id: u.patient.id, age: u.patient.age, gender: u.patient.gender } : null,
    })),
  })
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { doctorId, action } = body as { doctorId: string; action: 'activate' | 'deactivate' }

  const doctor = await db.doctor.findUnique({ where: { id: doctorId }, include: { user: true } })
  if (!doctor) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const newActive = action === 'activate'
  await db.doctor.update({ where: { id: doctorId }, data: { active: newActive } })

  await db.notification.create({
    data: {
      userId: doctor.user.id,
      title: newActive ? 'Account activated' : 'Account deactivated',
      message: newActive
        ? 'Your doctor account has been activated by the admin. Patients can now book with you.'
        : 'Your doctor account has been deactivated by the admin. Please contact support.',
      type: 'SYSTEM',
    },
  })

  return NextResponse.json({ ok: true, active: newActive })
}
