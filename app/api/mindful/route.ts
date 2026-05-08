import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { type, duration } = await req.json()
  const s = await prisma.mindfulSession.create({ data: { userId: session.userId, type, duration } })
  return NextResponse.json({ session: s })
}
