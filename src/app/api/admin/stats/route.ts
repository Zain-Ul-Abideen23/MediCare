import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const [totalDoctors, totalPatients, totalAppts, pendingAppts, confirmedAppts, completedAppts, cancelledAppts, rejectedAppts, priorityReqs, activeDoctors] =
    await Promise.all([
      db.doctor.count(),
      db.patient.count(),
      db.appointment.count(),
      db.appointment.count({ where: { status: 'PENDING' } }),
      db.appointment.count({ where: { status: 'CONFIRMED' } }),
      db.appointment.count({ where: { status: 'COMPLETED' } }),
      db.appointment.count({ where: { status: 'CANCELLED' } }),
      db.appointment.count({ where: { status: 'REJECTED' } }),
      db.priorityRequest.count({ where: { status: 'PENDING' } }),
      db.doctor.count({ where: { active: true } }),
    ])

  // today's appointments
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const todayAppts = await db.appointment.count({ where: { date: todayStr } })

  // specialty distribution
  const specialtyGroups = await db.doctor.groupBy({ by: ['specialty'], _count: true, orderBy: { _count: { specialty: 'desc' } } })

  // last 7 days appointment trend
  const sevenAgo = new Date()
  sevenAgo.setDate(sevenAgo.getDate() - 6)
  const recentAppts = await db.appointment.findMany({
    where: { createdAt: { gte: sevenAgo } },
    select: { createdAt: true, status: true },
  })
  const trend: { date: string; count: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const ds = `${d.getMonth() + 1}/${d.getDate()}`
    const cnt = recentAppts.filter((a) => {
      const ad = new Date(a.createdAt)
      return ad.getDate() === d.getDate() && ad.getMonth() === d.getMonth()
    }).length
    trend.push({ date: ds, count: cnt })
  }

  // top doctors
  const topDoctors = await db.doctor.findMany({
    orderBy: { rating: 'desc' },
    take: 5,
    include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } },
  })

  // Patient growth: last 6 months new patient registrations
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
  sixMonthsAgo.setDate(1)
  sixMonthsAgo.setHours(0, 0, 0, 0)
  const recentPatients = await db.patient.findMany({
    where: { createdAt: { gte: sixMonthsAgo } },
    select: { createdAt: true },
  })
  const patientGrowth: { month: string; count: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - i)
    const monthName = d.toLocaleDateString('en-US', { month: 'short' })
    const cnt = recentPatients.filter((p) => {
      const pd = new Date(p.createdAt)
      return pd.getMonth() === d.getMonth() && pd.getFullYear() === d.getFullYear()
    }).length
    patientGrowth.push({ month: monthName, count: cnt })
  }

  // Completion rate: completed / (completed + cancelled + rejected) as percentage
  const totalResolved = completedAppts + cancelledAppts + rejectedAppts
  const completionRate = totalResolved > 0 ? Math.round((completedAppts / totalResolved) * 100) : 0

  // New patients this month
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)
  const newPatientsThisMonth = await db.patient.count({ where: { createdAt: { gte: monthStart } } })

  // New doctors this month
  const newDoctorsThisMonth = await db.doctor.count({ where: { createdAt: { gte: monthStart } } })

  // Total prescriptions
  const totalPrescriptions = await db.prescription.count()

  return NextResponse.json({
    stats: {
      totalDoctors,
      totalPatients,
      totalAppointments: totalAppts,
      todayAppointments: todayAppts,
      pendingAppointments: pendingAppts,
      confirmedAppointments: confirmedAppts,
      completedAppointments: completedAppts,
      cancelledAppointments: cancelledAppts,
      rejectedAppointments: rejectedAppts,
      pendingPriorityRequests: priorityReqs,
      activeDoctors,
      newPatientsThisMonth,
      newDoctorsThisMonth,
      completionRate,
      totalPrescriptions,
    },
    specialtyDistribution: specialtyGroups.map((g) => ({ name: g.specialty, count: g._count })),
    trend,
    patientGrowth,
    topDoctors: topDoctors.map((d) => ({
      id: d.id,
      name: `Dr. ${d.user.firstName} ${d.user.lastName}`,
      specialty: d.specialty,
      rating: d.rating,
      patients: d.totalPatients,
      avatarUrl: d.user.avatarUrl,
    })),
  })
}
