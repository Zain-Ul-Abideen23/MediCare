import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().min(10).optional(),
  icon: z.string().optional(),
  durationMinutes: z.coerce.number().int().min(5).max(240).optional(),
  consultationType: z.enum(['online', 'clinic', 'both']).optional(),
  category: z.string().optional(),
  active: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await ctx.params
  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid data', details: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const d = parsed.data
  const updateData: Record<string, unknown> = {}
  if (d.name !== undefined) {
    updateData.name = d.name
    updateData.slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }
  if (d.description !== undefined) updateData.description = d.description
  if (d.icon !== undefined) updateData.icon = d.icon
  if (d.durationMinutes !== undefined) updateData.durationMinutes = d.durationMinutes
  if (d.consultationType !== undefined) updateData.consultationType = d.consultationType
  if (d.category !== undefined) updateData.category = d.category
  if (d.active !== undefined) updateData.active = d.active

  const service = await db.service.update({ where: { id }, data: updateData })
  return NextResponse.json({ service })
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { id } = await ctx.params
  // Check if any appointments reference this service
  const apptCount = await db.appointment.count({ where: { serviceId: id } })
  if (apptCount > 0) {
    // Soft delete - just deactivate
    await db.service.update({ where: { id }, data: { active: false } })
    return NextResponse.json({ ok: true, softDeleted: true })
  }
  await db.service.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const service = await db.service.findUnique({
    where: { id },
    include: { _count: { select: { doctors: true, appointments: true } } },
  })
  if (!service) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ service })
}
