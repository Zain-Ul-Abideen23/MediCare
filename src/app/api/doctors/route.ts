import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { parseJson } from '@/lib/constants'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const specialty = searchParams.get('specialty')
  const search = searchParams.get('search')
  const serviceId = searchParams.get('serviceId')
  const limit = Number(searchParams.get('limit') || 50)

  const where: Record<string, unknown> = { active: true }
  if (specialty && specialty !== 'all') where.specialty = specialty
  if (serviceId) where.services = { some: { serviceId } }

  const doctors = await db.doctor.findMany({
    where,
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, avatarUrl: true } },
      services: { include: { service: true } },
    },
    orderBy: { rating: 'desc' },
    take: limit,
  })

  // filter by search term (name) in memory
  let result = doctors.map((d) => ({
    id: d.id,
    specialty: d.specialty,
    qualifications: parseJson<string[]>(d.qualifications, []),
    expertise: parseJson<string[]>(d.expertise, []),
    experienceYears: d.experienceYears,
    languages: parseJson<string[]>(d.languages, []),
    bio: d.bio,
    clinicAddress: d.clinicAddress,
    consultationFee: d.consultationFee,
    rating: d.rating,
    totalPatients: d.totalPatients,
    totalReviews: d.totalReviews,
    active: d.active,
    workingHours: parseJson(d.workingHours, {}),
    name: `${d.user.firstName} ${d.user.lastName}`,
    email: d.user.email,
    phone: d.user.phone,
    avatarUrl: d.user.avatarUrl,
    userId: d.user.id,
    services: d.services.map((s) => s.service),
  }))

  if (search) {
    const q = search.toLowerCase()
    result = result.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.expertise.some((e) => e.toLowerCase().includes(q))
    )
  }

  return NextResponse.json({ doctors: result })
}
