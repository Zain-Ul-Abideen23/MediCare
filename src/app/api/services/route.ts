import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all')
  const user = await getCurrentUser()
  const showAll = all === '1' && user?.role === 'ADMIN'

  const services = await db.service.findMany({
    where: showAll ? {} : { active: true },
    orderBy: { category: 'asc' },
    include: { _count: { select: { doctors: true, appointments: true } } },
  })
  return NextResponse.json({
    services: services.map((s) => ({
      ...s,
      doctorCount: s._count.doctors,
      appointmentCount: s._count.appointments,
    })),
  })
}

const createSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  icon: z.string().default('🩺'),
  durationMinutes: z.coerce.number().int().min(5).max(240).default(30),
  consultationType: z.enum(['online', 'clinic', 'both']).default('both'),
  category: z.string().default('general'),
})

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid data', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const d = parsed.data
  const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const existing = await db.service.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json({ error: 'A service with this name already exists' }, { status: 409 })
  }

  const service = await db.service.create({
    data: {
      name: d.name,
      slug,
      description: d.description,
      icon: d.icon,
      durationMinutes: d.durationMinutes,
      consultationType: d.consultationType,
      category: d.category,
      active: true,
    },
  })
  return NextResponse.json({ service })
}
