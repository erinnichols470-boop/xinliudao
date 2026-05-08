import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'

const ZHIPU_KEY = process.env.ZHIPU_API_KEY!

const PROMPTS: Record<string, string> = {
  stroop: '根据Stroop色词测试数据（准确率、反应时、AQI得分），从选择性注意与抑制控制角度给出专业温暖分析（100-150字），指出优势和改善建议。',
  'stroop-advanced': '根据进阶版Stroop色词测试（5色，更高干扰）数据，深入分析执行注意网络效率，给出专业建议（100-150字）。',
  asrs: '根据ASRS-v1.1成人ADHD筛查量表（Kessler et al., 2005）得分，温和专业地解读注意力和多动冲动特征（120-180字），强调这只是筛查工具，建议专业评估。避免污名化。',
  maas: '根据正念注意觉知量表MAAS（Brown & Ryan, 2003）得分，分析当下觉知水平与自动驾驶倾向（100-150字），给出日常正念练习建议。',
  pss10: '根据感知压力量表PSS-10（Cohen et al., 1983）得分，分析近期压力体验水平（100-150字），给出压力管理和恢复策略建议。',
  phq9: '根据PHQ-9抑郁筛查量表（Kroenke et al., 2001）得分，温和专业地解读情绪状态（120-180字）。如分数偏高请建议寻求专业心理支持。语气要温暖有力量感。',
  gad7: '根据GAD-7广泛性焦虑量表（Spitzer et al., 2006）得分，温和分析焦虑体验模式（100-150字），给出具体可行的焦虑管理技巧。',
}

async function generateReport(type: string, score: number, results: Record<string, unknown>) {
  const prompt = PROMPTS[type] || '根据测评数据生成专业温暖的分析报告（100-150字），包含能力评估和改善建议。'
  const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ZHIPU_KEY}` },
    body: JSON.stringify({
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: `你是心流岛专属心理伙伴"灵犀"，${prompt}` },
        { role: 'user', content: `测评类型：${type}，主要得分：${score}，详细结果：${JSON.stringify(results)}` },
      ],
      max_tokens: 350,
      temperature: 0.7,
    }),
  })
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { type, score, results } = await req.json()
  const aiReport = await generateReport(type, score, results).catch(() => '')

  const assessment = await prisma.assessment.create({
    data: { userId: session.userId, type, score, results: JSON.stringify(results), aiReport },
  })
  return NextResponse.json({ assessment })
}

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const assessments = await prisma.assessment.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 30,
  })
  return NextResponse.json({ assessments })
}
