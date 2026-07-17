import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user || !user.doctor) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const doctorId = user.doctor.id

  // Last 8 weeks appointment counts
  const eightWeeksAgo = new Date()
  eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56)
  const recentAppts = await db.appointment.findMany({
    where: { doctorId, createdAt: { gte: eightWeeksAgo } },
    select: { createdAt: true, status: true },
  })

  const weeklyTrend: { week: string; count: number }[] = []
  for (let w = 7; w >= 0; w--) {
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - w * 7)
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)
    const cnt = recentAppts.filter((a) => {
      const ad = new Date(a.createdAt)
      return ad >= weekStart && ad < weekEnd
    }).length
    weeklyTrend.push({
      week: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: cnt,
    })
  }

  // Status distribution
  const allAppts = await db.appointment.findMany({ where: { doctorId }, select: { status: true } })
  const statusDist = [
    { name: 'Pending', value: allAppts.filter((a) => a.status === 'PENDING').length, color: '#f59e0b' },
    { name: 'Confirmed', value: allAppts.filter((a) => a.status === 'CONFIRMED').length, color: '#10b981' },
    { name: 'Completed', value: allAppts.filter((a) => a.status === 'COMPLETED').length, color: '#0d9488' },
    { name: 'Cancelled', value: allAppts.filter((a) => a.status === 'CANCELLED').length, color: '#ef4444' },
    { name: 'Rejected', value: allAppts.filter((a) => a.status === 'REJECTED').length, color: '#ec4899' },
  ]

  // Consultation type breakdown
  const byType = await db.appointment.groupBy({
    by: ['consultationType'],
    where: { doctorId },
    _count: true,
  })

  // Rating trend (last 10 reviews)
  const reviews = await db.review.findMany({
    where: { doctorId },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: { rating: true, createdAt: true },
  })
  const ratingTrend = reviews.reverse().map((r, i) => ({
    idx: `#${i + 1}`,
    rating: r.rating,
  }))

  // Today's breakdown
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const todaysAppts = await db.appointment.findMany({
    where: { doctorId, date: todayStr },
    select: { status: true },
  })

  // Unique patients
  const uniquePatients = await db.appointment.findMany({
    where: { doctorId },
    distinct: ['patientId'],
    select: { patientId: true },
  })

  return NextResponse.json({
    weeklyTrend,
    statusDistribution: statusDist,
    consultationTypes: byType.map((b) => ({ name: b.consultationType, count: b._count })),
    ratingTrend,
    summary: {
      totalAppointments: allAppts.length,
      todaysCount: todaysAppts.length,
      uniquePatients: uniquePatients.length,
      avgRating: reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '0',
      totalReviews: reviews.length,
    },
  })
}
