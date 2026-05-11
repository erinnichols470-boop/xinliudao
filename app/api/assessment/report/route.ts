import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'

const ZHIPU_KEY = process.env.ZHIPU_API_KEY!

// ── Score normalization ──────────────────────────────────────────────────────
// All domain scores normalized to 0–100 (higher = better PFC function)
function computeScores(
  stroopAqi: number,  // 0–95, higher = better cognitive control
  briefRaw: number,   // 0–48, lower = better executive behavior
  phq9Raw: number,    // 0–27, lower = better mood state
  gad7Raw: number,    // 0–21, lower = better anxiety
) {
  const cogCtrl   = Math.round(Math.min(100, (stroopAqi / 95) * 100))
  const execFunc  = Math.round(((48 - Math.min(briefRaw, 48)) / 48) * 100)
  const moodScore = Math.round(((27 - Math.min(phq9Raw, 27)) / 27) * 100)
  const anxScore  = Math.round(((21 - Math.min(gad7Raw, 21)) / 21) * 100)
  const emotionReg = Math.round(moodScore * 0.55 + anxScore * 0.45)

  // Weighted composite PFC index
  // BRIEF-A (40%) — most direct measure of executive behavior
  // Stroop  (30%) — objective cognitive performance
  // Emotion (30%) — affective factors modulating PFC
  const pfcScore = Math.round(cogCtrl * 0.30 + execFunc * 0.40 + emotionReg * 0.30)

  return { cogCtrl, execFunc, moodScore, anxScore, emotionReg, pfcScore }
}

function pfcLevel(score: number) {
  if (score >= 80) return { level: '优秀', labelCN: '前额叶功能运转高效', color: '#5BAD7A', desc: '各项认知控制指标均表现突出，前额叶执行网络高效运作。' }
  if (score >= 65) return { level: '良好', labelCN: '前额叶功能基本稳健', color: '#7FA58A', desc: '整体认知控制能力良好，个别维度存在提升空间。' }
  if (score >= 50) return { level: '中等', labelCN: '前额叶功能有待强化', color: '#7A9CB5', desc: '部分执行功能维度表现中等，系统性训练可带来显著改善。' }
  if (score >= 35) return { level: '偏低', labelCN: '前额叶功能明显受限', color: '#D4A535', desc: '多个执行功能领域存在显著困难，建议结合专业指导进行针对性干预。' }
  return { level: '较弱', labelCN: '前额叶功能需重点关注', color: '#C95C5C', desc: '前额叶多项核心功能指标偏低，建议寻求专业神经心理学评估。' }
}

// ── AI narrative generation ──────────────────────────────────────────────────
async function generateNarrative(params: {
  stroopAqi: number; stroopAcc: number; stroopRT: number; stroopType: string
  briefRaw: number; phq9Raw: number; gad7Raw: number
  cogCtrl: number; execFunc: number; emotionReg: number; pfcScore: number
}) {
  const { stroopAqi, stroopAcc, stroopRT, briefRaw, phq9Raw, gad7Raw,
          cogCtrl, execFunc, emotionReg, pfcScore } = params

  const prompt = `你是心安团队的AI神经心理学分析系统（AINPA）。根据以下四项基础认知测评数据，为每个部分生成专业、严谨的报告文本。

本次评估数据：
- Stroop色词干扰测试：AQI = ${stroopAqi}/95，准确率 = ${stroopAcc}%，平均反应时 = ${stroopRT}ms（认知控制指数：${cogCtrl}/100）
- BRIEF-A执行功能行为评定量表：原始分 = ${briefRaw}/48（执行功能指数：${execFunc}/100）
- PHQ-9患者健康问卷：原始分 = ${phq9Raw}/27
- GAD-7广泛性焦虑量表：原始分 = ${gad7Raw}/21（情绪调节指数：${emotionReg}/100）
- 前额叶综合认知指数（PFC-CI）：${pfcScore}/100

语言要求：专业严谨，使用第三方视角（称"受测者"），语气正式，引用具体数值，每部分字数严格控制。

请严格按照以下JSON格式返回（不要添加代码块标记）：
{"summary":"100-130字，前额叶功能整体状态的综合评估结论，引用PFC-CI数值，指出最强与最弱维度，语气客观专业","attention":"75-100字，基于Stroop数据分析选择性注意、认知抑制与信息处理速度，引用AQI与反应时","executive":"75-100字，基于BRIEF-A数据解读行为抑制、认知灵活性、工作记忆与计划组织能力","emotion":"75-100字，联合解读PHQ-9与GAD-7，分析情绪状态对前额叶认知控制功能的调节与影响","recommendation":"110-150字，针对当前最薄弱维度（指数最低者）提出3-4条具体可行的循证干预建议，专业有力"}`

  const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ZHIPU_KEY}` },
    body: JSON.stringify({
      model: 'glm-4-flash',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1200,
      temperature: 0.55,
    }),
  })
  const data = await res.json()
  const text: string = data.choices?.[0]?.message?.content || '{}'

  // Strip possible markdown code fences
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
  try {
    return JSON.parse(cleaned) as Record<string, string>
  } catch {
    return { summary: cleaned, attention: '', executive: '', emotion: '', recommendation: '' }
  }
}

// ── GET: return latest existing report ───────────────────────────────────────
export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const rec = await prisma.assessment.findFirst({
    where: { userId: session.userId, type: 'pfc_report' },
    orderBy: { createdAt: 'desc' },
  })
  if (!rec) return NextResponse.json({ report: null })

  let results: unknown
  try { results = JSON.parse(rec.results) } catch { results = {} }
  return NextResponse.json({ report: { ...rec, results } })
}

// ── POST: compute + generate + save report ───────────────────────────────────
export async function POST() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Fetch latest result for each of the 4 basic assessment types
  const [stroopRec, briefRec, phq9Rec, gad7Rec] = await Promise.all([
    prisma.assessment.findFirst({
      where: { userId: session.userId, type: { in: ['stroop', 'stroop-advanced'] } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.assessment.findFirst({
      where: { userId: session.userId, type: 'brief_a' },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.assessment.findFirst({
      where: { userId: session.userId, type: 'phq9' },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.assessment.findFirst({
      where: { userId: session.userId, type: 'gad7' },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  if (!stroopRec || !briefRec || !phq9Rec || !gad7Rec) {
    return NextResponse.json({ error: '请先完成全部 4 项基础测评（Stroop · BRIEF-A · PHQ-9 · GAD-7）' }, { status: 400 })
  }

  // Parse stored results
  let stroopResults: Record<string, number> = {}
  try { stroopResults = JSON.parse(stroopRec.results) } catch {}

  const stroopAqi = stroopRec.score
  const stroopAcc = stroopResults.accuracy ?? 0
  const stroopRT  = stroopResults.avgRT ?? 0
  const briefRaw  = briefRec.score
  const phq9Raw   = phq9Rec.score
  const gad7Raw   = gad7Rec.score

  // Algorithm
  const scores = computeScores(stroopAqi, briefRaw, phq9Raw, gad7Raw)
  const interpretation = pfcLevel(scores.pfcScore)

  // AI narrative (non-blocking fallback on error)
  let narrative: Record<string, string> = { summary: '', attention: '', executive: '', emotion: '', recommendation: '' }
  try {
    narrative = await generateNarrative({
      stroopAqi, stroopAcc, stroopRT, stroopType: stroopRec.type,
      briefRaw, phq9Raw, gad7Raw,
      cogCtrl: scores.cogCtrl, execFunc: scores.execFunc,
      emotionReg: scores.emotionReg, pfcScore: scores.pfcScore,
    })
  } catch { /* use empty fallback */ }

  const reportData = {
    generatedAt: new Date().toISOString(),
    stroopAqi, stroopAcc, stroopRT, stroopType: stroopRec.type,
    briefRaw, phq9Raw, gad7Raw,
    scores,
    interpretation,
    narrative,
    sourceDates: {
      stroop:   stroopRec.createdAt,
      brief_a:  briefRec.createdAt,
      phq9:     phq9Rec.createdAt,
      gad7:     gad7Rec.createdAt,
    },
  }

  // Upsert: replace previous report
  const existing = await prisma.assessment.findFirst({
    where: { userId: session.userId, type: 'pfc_report' },
    orderBy: { createdAt: 'desc' },
  })

  let saved
  if (existing) {
    saved = await prisma.assessment.update({
      where: { id: existing.id },
      data: { score: scores.pfcScore, results: JSON.stringify(reportData), aiReport: narrative.summary, createdAt: new Date() },
    })
  } else {
    saved = await prisma.assessment.create({
      data: { userId: session.userId, type: 'pfc_report', score: scores.pfcScore, results: JSON.stringify(reportData), aiReport: narrative.summary },
    })
  }

  return NextResponse.json({ report: { ...saved, results: reportData } })
}
