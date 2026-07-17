import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { db } from './db'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me-in-production-please-use-a-long-random-string'
const COOKIE_NAME = 'med_session'
const SESSION_DAYS = 7

export interface SessionPayload {
  userId: string
  role: string
  email: string
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: `${SESSION_DAYS}d` })
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload
  } catch {
    return null
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies()
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  })
}

export async function clearSessionCookie() {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}

export async function getSessionCookie(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(COOKIE_NAME)?.value
}

export async function getCurrentUser() {
  const token = await getSessionCookie()
  if (!token) return null
  const payload = await verifySession(token)
  if (!payload) return null
  const user = await db.user.findUnique({
    where: { id: payload.userId },
    include: { patient: true, doctor: true },
  })
  return user
}

export async function requireRole(roles: string[]) {
  const user = await getCurrentUser()
  if (!user || !roles.includes(user.role)) {
    return null
  }
  return user
}
