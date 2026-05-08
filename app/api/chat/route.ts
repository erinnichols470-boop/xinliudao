import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'

const ZHIPU_KEY = process.env.ZHIPU_API_KEY!

async function callGLM(messages: { role: string; content: string }[], maxTokens = 512) {
  const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ZHIPU_KEY}` },
    body: JSON.stringify({ model: 'glm-4-flash', messages, temperature: 0.8, max_tokens: maxTokens }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'GLM API Error')
  return data.choices[0].message.content as string
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { message } = await req.json()
  if (!message) return NextResponse.json({ error: 'Message required' }, { status: 400 })

  // 获取最近20条对话历史
  const history = await prisma.coachMessage.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
  history.reverse()

  const messages = [
    {
      role: 'system',
      content: `你是心流岛平台的AI心理教练，由智谱GLM-4驱动。心流岛是帮助用户通过科学训练提升注意力的平台。
用户：${session.name}。
平台功能：智能测评（Stroop测试/N-back/Go-No-Go）、训练游戏（专注之森/记忆宫殿/冲动猎人/决策迷宫/心流节奏）、正念冥想、数据追踪。
请以温暖简洁的语气回复（100-150字），适当用emoji，给出具体可行的建议。`,
    },
    ...history.map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: message },
  ]

  const reply = await callGLM(messages)

  // 保存对话到数据库
  await prisma.coachMessage.createMany({
    data: [
      { userId: session.userId, role: 'user', content: message },
      { userId: session.userId, role: 'assistant', content: reply },
    ],
  })

  return NextResponse.json({ reply })
}

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const messages = await prisma.coachMessage.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'asc' },
    take: 50,
  })
  return NextResponse.json({ messages })
}
