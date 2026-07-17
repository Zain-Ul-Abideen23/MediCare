import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'DOCTOR') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await ctx.params
  const prescription = await db.prescription.findUnique({ where: { id }, include: { appointment: true } })
  if (!prescription) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (user.doctor?.id !== prescription.appointment.doctorId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await db.prescription.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
