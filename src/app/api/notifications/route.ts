import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ notifications: [] })
  const { searchParams } = new NextRequest('http://x', {}).url ? {} : {}
  const notifs = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return NextResponse.json({ notifications: notifs })
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const { id, action } = body as { id: string; action: 'read' | 'readAll' }
  if (action === 'readAll') {
    await db.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } })
  } else if (id) {
    await db.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } })
  }
  return NextResponse.json({ ok: true })
}
