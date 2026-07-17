import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { parseJson } from '@/lib/constants'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const doctor = await db.doctor.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, avatarUrl: true } },
      services: { include: { service: true } },
      reviews: {
        include: { patient: { select: { firstName: true, lastName: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      unavailable: true,
    },
  })
  if (!doctor) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({
    doctor: {
      id: doctor.id,
      specialty: doctor.specialty,
      qualifications: parseJson<string[]>(doctor.qualifications, []),
      expertise: parseJson<string[]>(doctor.expertise, []),
      experienceYears: doctor.experienceYears,
      languages: parseJson<string[]>(doctor.languages, []),
      bio: doctor.bio,
      clinicAddress: doctor.clinicAddress,
      consultationFee: doctor.consultationFee,
      rating: doctor.rating,
      totalPatients: doctor.totalPatients,
      totalReviews: doctor.totalReviews,
      active: doctor.active,
      workingHours: parseJson(doctor.workingHours, {}),
      certificateUrls: parseJson<string[]>(doctor.certificateUrls, []),
      name: `${doctor.user.firstName} ${doctor.user.lastName}`,
      email: doctor.user.email,
      phone: doctor.user.phone,
      avatarUrl: doctor.user.avatarUrl,
      userId: doctor.user.id,
      services: doctor.services.map((s) => s.service),
      reviews: doctor.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        patientName: `${r.patient.firstName} ${r.patient.lastName}`,
        patientAvatar: r.patient.avatarUrl,
      })),
      unavailableDates: doctor.unavailable.map((u) => ({ date: u.date, reason: u.reason })),
    },
  })
}
