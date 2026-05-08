import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'

const ZHIPU_KEY = process.env.ZHIPU_API_KEY!

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [assessments, trainingSessions, mindfulSessions] = await Promise.all([
    prisma.assessment.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' }, take: 30 }),
    prisma.trainingSession.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' }, take: 30 }),
    prisma.mindfulSession.findMany({ where: { userId: session.userId }, orderBy: { createdAt: 'desc' }, take: 30 }),
  ])

  const latestAQI = assessments[0]?.score ?? null
  const totalTrainTime = trainingSessions.reduce((s, t) => s + t.duration, 0)
  const streakDays = computeStreak(trainingSessions.map(s => s.createdAt))
  const avgFlow = trainingSessions.filter(s => s.flowScore).reduce((s, t, _, a) => s + (t.flowScore ?? 0) / a.length, 0)

  // AI 今日洞察
  let insight = ''
  try {
    const statsText = `用户${session.name}，最新AQI：${latestAQI ?? '暂无'}分，连续训练${streakDays}天，累计训练${Math.round(totalTrainTime / 60)}分钟，共完成${assessments.length}次测评。`
    const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ZHIPU_KEY}` },
      body: JSON.stringify({
        model: 'glm-4-flash',
        messages: [
          { role: 'system', content: '你是心流岛AI教练，根据用户数据生成今日个性化洞察（50字以内，温暖鼓励，适当emoji）。' },
          { role: 'user', content: statsText + `今天是${new Date().toLocaleDateString('zh-CN', { weekday: 'long' })}。` },
        ],
        max_tokens: 120,
      }),
    })
    const data = await res.json()
    insight = data.choices?.[0]?.message?.content || ''
  } catch { insight = '' }

  return NextResponse.json({
    latestAQI,
    streakDays,
    totalTrainMinutes: Math.round(totalTrainTime / 60),
    avgFlowScore: Math.round(avgFlow),
    assessmentCount: assessments.length,
    recentAssessments: assessments.slice(0, 5),
    recentTraining: trainingSessions.slice(0, 5),
    insight,
  })
}

function computeStreak(dates: Date[]): number {
  if (!dates.length) return 0
  const days = [...new Set(dates.map(d => new Date(d).toDateString()))].sort().reverse()
  let streak = 0
  const today = new Date().toDateString()
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  if (days[0] !== today && days[0] !== yesterday) return 0
  for (let i = 0; i < days.length; i++) {
    const expected = new Date(Date.now() - i * 86400000).toDateString()
    if (days[i] === expected) streak++
    else break
  }
  return streak
}
