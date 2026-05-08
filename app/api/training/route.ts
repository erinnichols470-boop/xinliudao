import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { gameType, score, duration, flowScore } = await req.json()

  const session_ = await prisma.trainingSession.create({
    data: { userId: session.userId, gameType, score, duration, flowScore },
  })
  return NextResponse.json({ session: session_ })
}

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const sessions = await prisma.trainingSession.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 30,
  })
  return NextResponse.json({ sessions })
}
