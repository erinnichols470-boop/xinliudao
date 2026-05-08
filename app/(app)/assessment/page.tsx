'use client'
import { useState, useCallback, useEffect, useRef } from 'react'

/* ═══════════════════════════════════════════════
   STROOP TEST
═══════════════════════════════════════════════ */
const COLS_BASIC = [
  { n: '红色', h: '#C95C5C', key: 'R' },
  { n: '绿色', h: '#5BAD7A', key: 'G' },
  { n: '蓝色', h: '#5B8FD4', key: 'B' },
]
const COLS_ADVANCED = [
  { n: '红色', h: '#C95C5C', key: 'R' },
  { n: '绿色', h: '#5BAD7A', key: 'G' },
  { n: '蓝色', h: '#5B8FD4', key: 'B' },
  { n: '黄色', h: '#D4AA3A', key: 'Y' },
  { n: '紫色', h: '#9B72CF', key: 'P' },
]

function StroopTest({ onFinish, advanced }: {
  onFinish: (r: { score: number; errors: number; avgRT: number }) => void
  advanced: boolean
}) {
  const COLS = advanced ? COLS_ADVANCED : COLS_BASIC
  const TRIALS = advanced ? 20 : 15
  const [trial, setTrial] = useState(0)
  const [score, setScore] = useState(0)
  const [err, setErr] = useState(0)
  const [cur, setCur] = useState<{ word: string; color: string; ans: number } | null>(null)
  const [fb, setFb] = useState<'ok' | 'no' | null>(null)
  const [rts, setRts] = useState<number[]>([])
  const st = useRef<number>(0)
  const locked = useRef(false)

  const next = useCallback(() => {
    locked.current = false
    const wi = Math.floor(Math.random() * COLS.length)
    let ci = Math.floor(Math.random() * COLS.length)
    if (Math.random() < 0.65 && ci === wi) ci = (ci + 1) % COLS.length
    setCur({ word: COLS[wi].n, color: COLS[ci].h, ans: ci })
    st.current = Date.now(); setFb(null)
  }, [COLS])

  useEffect(() => { next() }, [])

  const answer = useCallback((i: number) => {
    if (locked.current || !cur) return
    locked.current = true
    const rt = Date.now() - st.current
    const ok = i === cur.ans
    setFb(ok ? 'ok' : 'no')
    setRts(p => {
      const newRts = [...p, rt]
      const ns = ok ? score + 1 : score
      const ne = ok ? err : err + 1
      if (ok) setScore(ns); else setErr(ne)
      setTimeout(() => {
        if (trial + 1 >= TRIALS) onFinish({ score: ns, errors: ne, avgRT: Math.round(newRts.reduce((a, b) => a + b, 0) / newRts.length) })
        else { setTrial(t => t + 1); next() }
      }, 320)
      return newRts
    })
  }, [cur, score, err, trial, TRIALS, next, onFinish])

  useEffect(() => {
    const h = (e: KeyboardEvent) => { const k = e.key.toUpperCase(); const i = COLS.findIndex(c => c.key === k); if (i !== -1) answer(i) }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [answer, COLS])

  if (!cur) return null
  return (
    <div style={{ textAlign: 'center', padding: '32px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontSize: 14, color: 'var(--text3)', fontWeight: 300 }}>试次 {trial + 1} / {TRIALS}</span>
        <div style={{ display: 'flex', gap: 20 }}>
          <span style={{ color: '#5BAD7A', fontWeight: 600 }}>✓ {score}</span>
          <span style={{ color: '#C95C5C', fontWeight: 600 }}>✗ {err}</span>
        </div>
      </div>
      <div style={{ height: 6, background: 'rgba(160,180,200,0.18)', borderRadius: 50, maxWidth: 420, margin: '0 auto 36px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${(trial / TRIALS) * 100}%`, background: 'linear-gradient(90deg,#7A9CB5,#7FA58A)', borderRadius: 50, transition: 'width 0.3s' }} />
      </div>
      <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 8, fontWeight: 300 }}>选择与文字<strong style={{ color: 'var(--text)', fontWeight: 600 }}>墨水颜色</strong>一致的圆形</p>
      <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 28, fontWeight: 300 }}>键盘快捷键：{COLS.map(c => `${c.key}=${c.n[0]}`).join('  ')}</p>
      <div style={{ fontSize: 76, fontWeight: 700, color: cur.color, marginBottom: 44, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cur.word}</div>
      <div style={{ display: 'flex', gap: advanced ? 16 : 24, justifyContent: 'center', flexWrap: 'wrap' }}>
        {COLS.map((c, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
            <button onClick={() => answer(i)} style={{ width: advanced ? 56 : 64, height: advanced ? 56 : 64, borderRadius: '50%', background: c.h, border: `3px solid ${c.h}55`, cursor: 'pointer', boxShadow: `0 4px 18px ${c.h}60`, transition: 'transform 0.12s', outline: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.1)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')} />
            <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>{c.n}</span>
            <span style={{ fontSize: 10, color: 'var(--text3)', background: 'rgba(160,180,200,0.18)', borderRadius: 5, padding: '1px 6px', fontFamily: 'monospace', fontWeight: 500 }}>{c.key}</span>
          </div>
        ))}
      </div>
      {fb && <div style={{ marginTop: 26, fontSize: 16, fontWeight: 600, color: fb === 'ok' ? '#5BAD7A' : '#C95C5C', animation: 'fadeIn 0.15s ease' }}>{fb === 'ok' ? '✓ 正确！' : '✗ 错误'}</div>}
    </div>
  )
}

/* ═══════════════════════════════════════════════
   SCALE QUESTIONNAIRE ENGINE
═══════════════════════════════════════════════ */
type Option = { label: string; value: number }
type ScaleConfig = {
  id: string
  title: string
  shortTitle: string
  reference: string
  doi: string
  timeMin: number
  instructions: string
  items: string[]
  options: Option[]
  reverseItems?: number[]
  scoring: (raw: number) => { label: string; color: string; range: string; desc: string }
  maxRaw?: number
}

const SCALES: ScaleConfig[] = [
  /* ── ASRS-v1.1 完整版 18题 ── */
  {
    id: 'asrs',
    title: '成人ADHD自评量表（ASRS-v1.1 完整版）',
    shortTitle: 'ASRS 注意力筛查',
    reference: 'Kessler et al., Psychological Medicine, 2005',
    doi: '10.1017/S0033291704002892',
    timeMin: 6,
    instructions: '以下问题询问你在过去6个月中的感受和行为。请根据每种情况发生的频率，选择最符合你的选项。Part A（1-6题）为核心筛查题目，Part B（7-18题）提供进一步诊断信息。',
    options: [
      { label: '从不', value: 0 },
      { label: '很少', value: 1 },
      { label: '有时', value: 2 },
      { label: '经常', value: 3 },
      { label: '总是', value: 4 },
    ],
    items: [
      /* Part A */
      '当一项任务最困难的部分已经完成，你有多难完成其余细节？',
      '在做一项需要组织的任务时，你有多难按顺序完成？',
      '你有多难记住约会或义务？',
      '当一项任务需要大量思考时，你有多频繁地推迟或逃避开始？',
      '当必须长时间坐着时，你有多频繁地坐立不安、手脚动个不停？',
      '你有多频繁地感到过于活跃，像是被发动机驱动，停不下来？',
      /* Part B */
      '你有多频繁地在做一项无聊或困难的项目时犯粗心的错误？',
      '当你在做无聊或重复性工作时，你有多难保持注意力？',
      '即使别人直接与你说话，你有多难集中注意力听他们说的话？',
      '你有多频繁地把东西放错地方，或难以找到家里或工作中的东西？',
      '你有多频繁地被周围的活动或噪音分散注意力？',
      '在需要保持坐姿的会议或其他场合，你有多频繁地离开座位？',
      '你有多频繁地感到坐立不安或焦躁不安？',
      '当你有独处时间时，你有多难放松或休息？',
      '你有多频繁地感到过于活跃，迫不得已要做某件事？',
      '在社交场合，你有多频繁地说话过多？',
      '在轮到对方说话时，你有多频繁地把对方还没说出口的话抢先说出来？',
      '在需要等待轮到自己时（例如排队），你有多难保持等待？',
    ],
    scoring: (raw) => {
      if (raw <= 23) return { label: '未见明显症状', color: '#5BAD7A', range: '0–23', desc: '注意力和活动水平在正常范围内，未见明显ADHD相关症状。' }
      if (raw <= 47) return { label: '轻至中度关注', color: '#D4AA3A', range: '24–47', desc: '存在一定程度的注意力分散或活动调节困难，建议关注并适当训练。' }
      return { label: '需进一步评估', color: '#D4A090', range: '48–72', desc: '筛查结果提示可能存在较明显的注意力相关困难，建议咨询专业心理健康人士进行全面评估。' }
    },
    maxRaw: 72,
  },

  /* ── MAAS ── */
  {
    id: 'maas',
    title: '正念注意觉知量表（MAAS）',
    shortTitle: 'MAAS 正念觉知',
    reference: 'Brown & Ryan, J. Personality & Social Psychology, 2003',
    doi: '10.1037/0022-3514.84.4.822',
    timeMin: 5,
    instructions: '以下陈述描述了日常经历。请使用1到6的量表说明你多频繁地有这种经历。作答时不必思考"应该"如何，只需如实反映你的实际体验。',
    options: [
      { label: '几乎总是', value: 1 },
      { label: '非常频繁', value: 2 },
      { label: '有些频繁', value: 3 },
      { label: '有些不频繁', value: 4 },
      { label: '非常不频繁', value: 5 },
      { label: '几乎从不', value: 6 },
    ],
    items: [
      '我可能会因为不注意而打破或洒出东西，或发生小事故',
      '我很难在当前活动中保持专注',
      '做事时感到身体上没有完全投入其中',
      '我会急于到达目的地，而忽略沿途的体验',
      '忽略身体紧张或不舒服的信号，直到它们真的引起我的注意',
      '我在认识某人后几乎立刻就忘了他们的名字',
      '好像在"自动驾驶"状态下行动，没有意识到自己在做什么',
      '匆忙完成活动，没有真正注意它们',
      '太专注于要去的地方，以至于无法享受旅途',
      '机械地进行工作或任务，没有真正意识到在做什么',
      '一边听别人说话，一边同时做其他事情',
      '开车到某个地方，然后想不起途中是怎么过来的',
      '发现自己沉浸在对未来或过去的担忧中',
      '做事时注意力不集中',
      '吃零食时没有真正意识到自己在吃东西',
    ],
    scoring: (raw) => {
      const avg = raw / 15
      if (avg >= 4.5) return { label: '高度觉知', color: '#5BAD7A', range: '均值≥4.5', desc: '当下觉知能力强，能较好地保持对当前体验的关注，自动驾驶模式出现较少。' }
      if (avg >= 3.5) return { label: '中等觉知', color: '#7A9CB5', range: '均值3.5–4.5', desc: '觉知能力处于中等水平，有一定的自动化行为倾向，正念练习可进一步提升。' }
      if (avg >= 2.5) return { label: '觉知有待提升', color: '#D4AA3A', range: '均值2.5–3.5', desc: '较容易进入自动驾驶模式，建议通过正式正念练习增强当下觉知能力。' }
      return { label: '觉知较低', color: '#D4A090', range: '均值<2.5', desc: '经常处于自动驾驶状态，建议系统性学习正念冥想，从每天5分钟开始。' }
    },
    maxRaw: 90,
  },

  /* ── PSS-10 ── */
  {
    id: 'pss10',
    title: '感知压力量表（PSS-10）',
    shortTitle: 'PSS-10 压力评估',
    reference: 'Cohen, Kamarck & Mermelstein, J. Health & Social Behavior, 1983',
    doi: '10.2307/2136404',
    timeMin: 3,
    instructions: '以下问题询问你在过去一个月中的感受和想法。请对每个问题选择最符合你实际情况的选项。',
    options: [
      { label: '从不', value: 0 },
      { label: '偶尔', value: 1 },
      { label: '有时', value: 2 },
      { label: '相当频繁', value: 3 },
      { label: '非常频繁', value: 4 },
    ],
    reverseItems: [3, 4, 6, 7],
    items: [
      '因为发生了意外的事情而感到不安？',
      '感到无法控制生活中重要的事情？',
      '感到紧张和有压力？',
      '成功地处理了生活中的烦恼和麻烦？',
      '感到有效地应对了生活中的重要变化？',
      '对自己处理个人问题的能力感到有信心？',
      '感到事情顺着你的意愿发展？',
      '发现自己无法应对所有必须完成的事情？',
      '能够控制生活中令你烦恼的事情？',
      '感到事情已超出你的控制？',
    ],
    scoring: (raw) => {
      if (raw <= 13) return { label: '低压力', color: '#5BAD7A', range: '0–13', desc: '当前感知压力水平较低，心理韧性良好，能较好地应对日常挑战。' }
      if (raw <= 26) return { label: '中等压力', color: '#D4AA3A', range: '14–26', desc: '处于中等压力水平，建议关注压力来源，适当增加放松和恢复活动。' }
      return { label: '高压力', color: '#C95C5C', range: '27–40', desc: '当前感知压力较高，建议积极采取减压措施，必要时寻求专业支持。' }
    },
    maxRaw: 40,
  },

  /* ── PHQ-9 ── */
  {
    id: 'phq9',
    title: '患者健康问卷（PHQ-9）',
    shortTitle: 'PHQ-9 情绪状态',
    reference: 'Kroenke, Spitzer & Williams, J. General Internal Medicine, 2001',
    doi: '10.1046/j.1525-1497.2001.016009606.x',
    timeMin: 3,
    instructions: '在过去两周里，以下问题描述的状况对你造成困扰的频率是多少？',
    options: [
      { label: '没有', value: 0 },
      { label: '有几天', value: 1 },
      { label: '超过一半时间', value: 2 },
      { label: '几乎每天', value: 3 },
    ],
    items: [
      '做事时提不起劲或没有兴趣',
      '感到心情低落、沮丧或绝望',
      '入睡困难、睡不安稳或睡眠过多',
      '感觉疲倦或没有活力',
      '食欲不振或吃太多',
      '觉得自己很糟糕——或觉得自己很失败，或让自己和家人失望',
      '对事物专注有困难，例如看报纸或看电视时',
      '行动或说话速度缓慢到别人已经察觉，或相反——烦躁不安、坐立不安',
      '有不如死掉或用某种方式伤害自己的念头',
    ],
    scoring: (raw) => {
      if (raw <= 4) return { label: '无或极少抑郁症状', color: '#5BAD7A', range: '0–4', desc: '情绪状态良好，当前几乎没有抑郁相关症状。' }
      if (raw <= 9) return { label: '轻度抑郁倾向', color: '#7A9CB5', range: '5–9', desc: '存在一些低落情绪，建议关注睡眠、运动和社交支持，适当进行正念练习。' }
      if (raw <= 14) return { label: '中度抑郁倾向', color: '#D4AA3A', range: '10–14', desc: '情绪困扰较为明显，建议与专业心理咨询师交流，同时增加规律运动和社交活动。' }
      if (raw <= 19) return { label: '中重度抑郁倾向', color: '#D4A090', range: '15–19', desc: '情绪症状较重，强烈建议寻求心理健康专业人士的帮助。你值得被支持。' }
      return { label: '重度抑郁倾向', color: '#C95C5C', range: '20–27', desc: '情绪困扰严重，请务必尽快联系心理健康专业人士或拨打心理援助热线。你不是一个人。' }
    },
    maxRaw: 27,
  },

  /* ── GAD-7 ── */
  {
    id: 'gad7',
    title: '广泛性焦虑量表（GAD-7）',
    shortTitle: 'GAD-7 焦虑筛查',
    reference: 'Spitzer et al., Archives of Internal Medicine, 2006',
    doi: '10.1001/archinte.166.10.1092',
    timeMin: 2,
    instructions: '在过去两周里，以下问题描述的状况对你造成困扰的频率是多少？',
    options: [
      { label: '没有', value: 0 },
      { label: '有几天', value: 1 },
      { label: '超过一半时间', value: 2 },
      { label: '几乎每天', value: 3 },
    ],
    items: [
      '感到紧张、焦虑或烦躁',
      '无法停止或控制担忧',
      '对各种各样的事情担忧过多',
      '很难放松下来',
      '烦躁不安，以至于很难静坐',
      '变得容易烦恼或易怒',
      '感到好像将有可怕的事情发生，感到害怕',
    ],
    scoring: (raw) => {
      if (raw <= 4) return { label: '无或极少焦虑症状', color: '#5BAD7A', range: '0–4', desc: '焦虑水平很低，情绪调节良好，几乎没有焦虑相关困扰。' }
      if (raw <= 9) return { label: '轻度焦虑', color: '#7A9CB5', range: '5–9', desc: '存在一些焦虑体验，建议练习深呼吸、正念冥想等放松技巧。' }
      if (raw <= 14) return { label: '中度焦虑', color: '#D4AA3A', range: '10–14', desc: '焦虑体验较为明显，建议系统性地学习焦虑管理技术，并考虑寻求专业支持。' }
      return { label: '重度焦虑', color: '#C95C5C', range: '15–21', desc: '焦虑症状较重，强烈建议寻求专业心理或精神健康人士的评估与帮助。' }
    },
    maxRaw: 21,
  },
]

/* ── Scale Questionnaire Component ── */
function ScaleQuestionnaire({ scale, onFinish }: {
  scale: ScaleConfig
  onFinish: (raw: number, answers: number[]) => void
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(Array(scale.items.length).fill(null))
  const [submitted, setSubmitted] = useState(false)

  const set = (i: number, v: number) => setAnswers(a => { const n = [...a]; n[i] = v; return n })
  const allAnswered = answers.every(a => a !== null)
  const answeredCount = answers.filter(a => a !== null).length

  const submit = () => {
    if (!allAnswered) { setSubmitted(true); return }
    const raw = answers.reduce<number>((sum, val, i) => {
      if (val === null) return sum
      if (scale.reverseItems?.includes(i)) {
        const maxVal = scale.options[scale.options.length - 1].value
        const minVal = scale.options[0].value
        return sum + (maxVal + minVal - val)
      }
      return sum + val
    }, 0)
    onFinish(raw, answers as number[])
  }

  const unanswered = submitted ? answers.map((a, i) => a === null ? i : -1).filter(i => i !== -1) : []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 28, alignItems: 'start' }}>
      {/* Left sticky info panel */}
      <div style={{ position: 'sticky', top: 24 }}>
        <div className="gc" style={{ padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 10, lineHeight: 1.4 }}>{scale.shortTitle}</div>
          <div style={{ height: 5, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden', marginBottom: 8 }}>
            <div style={{ height: '100%', width: `${(answeredCount / scale.items.length) * 100}%`, background: 'linear-gradient(90deg,#7FA58A,#7A9CB5)', borderRadius: 50, transition: 'width 0.3s' }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, marginBottom: 16 }}>已完成 {answeredCount} / {scale.items.length} 题</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.65, background: 'rgba(122,156,181,0.08)', borderRadius: 14, padding: '12px 14px', marginBottom: 14, fontWeight: 300, borderLeft: '2px solid rgba(122,156,181,0.4)' }}>
            {scale.instructions}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, marginBottom: 18, lineHeight: 1.5 }}>
            📚 {scale.reference}
          </div>
          {submitted && unanswered.length > 0 && (
            <div style={{ marginBottom: 14, padding: '8px 12px', borderRadius: 12, background: 'rgba(201,92,92,0.09)', color: '#C95C5C', fontSize: 12 }}>
              还有 {unanswered.length} 题未作答（已高亮）
            </div>
          )}
          <button onClick={submit} style={{ width: '100%', height: 46, borderRadius: 50, background: allAnswered ? 'linear-gradient(140deg,#7FA58A,#8FBAA0)' : 'rgba(160,180,200,0.3)', color: allAnswered ? 'white' : 'var(--text3)', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', boxShadow: allAnswered ? '0 6px 22px rgba(127,165,138,0.35)' : 'none' }}>
            {allAnswered ? '提交分析 →' : `提交（${answeredCount}/${scale.items.length}）`}
          </button>
        </div>
      </div>

      {/* Right: questions */}
      <div>
        {/* Option header */}
        <div style={{ display: 'grid', gridTemplateColumns: `1fr repeat(${scale.options.length}, 1fr)`, gap: 4, marginBottom: 8, paddingLeft: 4 }}>
          <div />
          {scale.options.map((o, i) => (
            <div key={i} style={{ fontSize: 10, color: 'var(--text3)', textAlign: 'center', fontWeight: 400, lineHeight: 1.3, padding: '0 2px' }}>{o.label}</div>
          ))}
        </div>
        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {scale.items.map((item, qi) => {
            const isUnanswered = unanswered.includes(qi)
            return (
              <div key={qi} style={{ display: 'grid', gridTemplateColumns: `1fr repeat(${scale.options.length}, 1fr)`, gap: 4, alignItems: 'center', padding: '10px 12px', borderRadius: 14, background: isUnanswered ? 'rgba(201,92,92,0.07)' : answers[qi] !== null ? 'rgba(127,165,138,0.07)' : 'rgba(255,255,255,0.40)', border: `1px solid ${isUnanswered ? 'rgba(201,92,92,0.25)' : answers[qi] !== null ? 'rgba(127,165,138,0.18)' : 'rgba(255,255,255,0.75)'}`, transition: 'all 0.15s' }}>
                <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 300, lineHeight: 1.5, paddingRight: 10 }}>
                  <span style={{ fontSize: 10, color: 'var(--text3)', marginRight: 6, fontFamily: 'monospace' }}>{qi + 1}.</span>{item}
                </div>
                {scale.options.map((o, oi) => (
                  <button key={oi} onClick={() => set(qi, o.value)} style={{ height: 34, borderRadius: 10, border: `1.5px solid ${answers[qi] === o.value ? 'transparent' : 'rgba(160,180,200,0.28)'}`, background: answers[qi] === o.value ? 'linear-gradient(140deg,#7FA58A,#7A9CB5)' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.15s', backdropFilter: 'blur(8px)' }}>
                    {answers[qi] === o.value && <span style={{ fontSize: 12, color: 'white', fontWeight: 600 }}>✓</span>}
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   RESULT CARD (shared)
═══════════════════════════════════════════════ */
function ResultCard({ raw, maxRaw, interpretation, aiReport, saving, onRetake, onBack, scaleName }: {
  raw: number; maxRaw: number; interpretation: { label: string; color: string; range: string; desc: string }
  aiReport: string; saving: boolean; onRetake: () => void; onBack: () => void; scaleName: string
}) {
  const pct = Math.round((raw / maxRaw) * 100)
  return (
    <div className="fade-up" style={{ maxWidth: 700, margin: '0 auto' }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{scaleName} · 测评完成 🎉</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 22, fontWeight: 300 }}>结果已保存至你的档案</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {/* Score panel */}
        <div className="gc" style={{ textAlign: 'center', padding: 28 }}>
          <div style={{ fontSize: 64, fontWeight: 700, color: interpretation.color, marginBottom: 4 }}>{raw}</div>
          <div style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 300, marginBottom: 16 }}>满分 {maxRaw}</div>
          <div style={{ padding: '8px 20px', borderRadius: 50, background: `${interpretation.color}18`, color: interpretation.color, fontWeight: 600, fontSize: 14, display: 'inline-block', marginBottom: 14 }}>{interpretation.label}</div>
          <div style={{ height: 8, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden', marginBottom: 12 }}>
            <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg,${interpretation.color}88,${interpretation.color})`, borderRadius: 50, transition: 'width 1.4s cubic-bezier(.22,.68,0,1.2)' }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>参考区间：{interpretation.range}</div>
          <div style={{ marginTop: 14, fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, fontWeight: 300, textAlign: 'left' }}>{interpretation.desc}</div>
        </div>
        {/* AI analysis */}
        <div className="gc">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 34, height: 34, borderRadius: 11, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>✨</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>灵犀 · 深度解读</div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, padding: '14px', background: 'rgba(160,180,200,0.08)', borderRadius: 16, fontWeight: 300, minHeight: 100, marginBottom: 18 }}>
            {saving
              ? <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>{[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)', display: 'inline-block', animation: `dotPulse 1.3s ease ${i*0.22}s infinite` }} />)}<span style={{ marginLeft: 6, color: 'var(--text3)' }}>灵犀正在分析…</span></span>
              : aiReport}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onRetake} style={{ flex: 1, height: 42, borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>重测</button>
            <button onClick={onBack} style={{ flex: 2, height: 42, borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 500, fontSize: 13, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>返回测评中心</button>
          </div>
        </div>
      </div>
      {/* Disclaimer */}
      <div style={{ marginTop: 16, padding: '12px 18px', borderRadius: 16, background: 'rgba(160,180,200,0.10)', fontSize: 12, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.7 }}>
        ⚠️ 本测评基于权威量表，仅供参考和自我了解，不构成临床诊断。如分数提示需关注，建议寻求专业心理健康人士帮助。
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
type Phase = 'select' | 'stroop' | 'stroop-result' | `scale:${string}` | `result:${string}`

const TEST_CATALOG = [
  {
    id: 'stroop', group: '认知测试', ico: '⚡', title: 'Stroop 色词干扰', col: '#7A9CB5',
    tag: '已解锁', time: '2分钟', ref: 'MacLeod, Psychol. Bull., 1991',
    desc: '测量选择性注意与抑制控制，前额叶执行功能核心指标。支持键盘 R/G/B 操作。',
    actions: [
      { label: '标准版 (3色)', type: 'stroop-basic' },
      { label: '进阶版 (5色)', type: 'stroop-advanced' },
    ],
  },
  {
    id: 'asrs', group: '自评量表', ico: '🧩', title: 'ASRS 成人注意力筛查', col: '#9B72CF',
    tag: '已解锁', time: '3分钟', ref: 'Kessler et al., 2005',
    desc: 'WHO推荐的成人ADHD症状筛查工具，评估注意力不集中与多动冲动倾向。',
    actions: [{ label: '开始量表', type: 'asrs' }],
  },
  {
    id: 'pss10', group: '自评量表', ico: '🌡', title: 'PSS-10 感知压力评估', col: '#D4A090',
    tag: '已解锁', time: '3分钟', ref: 'Cohen et al., 1983',
    desc: '评估过去一个月的主观压力感受水平，覆盖失控感与超负荷体验。',
    actions: [{ label: '开始量表', type: 'pss10' }],
  },
  {
    id: 'gad7', group: '自评量表', ico: '🌀', title: 'GAD-7 焦虑筛查', col: '#7FA58A',
    tag: '已解锁', time: '2分钟', ref: 'Spitzer et al., 2006',
    desc: '广泛性焦虑障碍筛查工具，敏感度89%，特异度82%，临床广泛使用。',
    actions: [{ label: '开始量表', type: 'gad7' }],
  },
  {
    id: 'phq9', group: '自评量表', ico: '🌧', title: 'PHQ-9 情绪健康评估', col: '#7A9CB5',
    tag: '已解锁', time: '3分钟', ref: 'Kroenke et al., 2001',
    desc: '患者健康问卷抑郁模块，信效度极高的情绪状态筛查工具。',
    actions: [{ label: '开始量表', type: 'phq9' }],
  },
  {
    id: 'maas', group: '自评量表', ico: '🍃', title: 'MAAS 正念注意觉知', col: '#5BAD7A',
    tag: '已解锁', time: '5分钟', ref: 'Brown & Ryan, 2003',
    desc: '测量日常生活中当下觉知水平，反映自动驾驶倾向和正念能力基线。',
    actions: [{ label: '开始量表', type: 'maas' }],
  },
]

export default function AssessmentPage() {
  const [phase, setPhase] = useState<Phase>('select')
  const [advanced, setAdvanced] = useState(false)
  const [stroopResult, setStroopResult] = useState<{ score: number; errors: number; avgRT: number } | null>(null)
  const [scaleRaw, setScaleRaw] = useState<number>(0)
  const [aiReport, setAiReport] = useState('')
  const [saving, setSaving] = useState(false)
  const [interp, setInterp] = useState<{ label: string; color: string; range: string; desc: string } | null>(null)

  const save = async (type: string, score: number, results: object) => {
    setSaving(true); setAiReport('')
    fetch('/api/assessment', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, score, results }),
    }).then(r => r.json()).then(d => { setAiReport(d.assessment?.aiReport || ''); setSaving(false) }).catch(() => setSaving(false))
  }

  /* Stroop finish */
  useEffect(() => {
    if (phase === 'stroop-result' && stroopResult) {
      const TRIALS = advanced ? 20 : 15
      const acc = Math.round((stroopResult.score / TRIALS) * 100)
      const aqi = Math.min(95, Math.round(44 + acc * 0.38 + (1 - stroopResult.avgRT / 1500) * 18))
      save(advanced ? 'stroop-advanced' : 'stroop', aqi, { ...stroopResult, accuracy: acc })
    }
  }, [phase, stroopResult])

  /* Scale finish handler */
  const handleScaleFinish = (scaleId: string, raw: number, answers: number[]) => {
    const cfg = SCALES.find(s => s.id === scaleId)!
    const interpretation = cfg.scoring(raw)
    setScaleRaw(raw); setInterp(interpretation)
    setPhase(`result:${scaleId}`)
    save(scaleId, raw, { raw, answers, interpretation: interpretation.label })
  }

  /* ── Stroop screen ── */
  if (phase === 'stroop') return (
    <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 30 }}>
        <button onClick={() => setPhase('select')} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 返回</button>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>Stroop 色词干扰测试{advanced ? ' · 进阶版' : ''}</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 3, fontWeight: 300 }}>键盘 R/G/B{advanced ? '/Y/P' : ''} 或点击作答</div>
        </div>
      </div>
      <div className="gc" style={{ maxWidth: 580, margin: '0 auto' }}>
        <StroopTest advanced={advanced} onFinish={r => { setStroopResult(r); setPhase('stroop-result') }} />
      </div>
    </div>
  )

  /* ── Stroop result ── */
  if (phase === 'stroop-result' && stroopResult) {
    const TRIALS = advanced ? 20 : 15
    const acc = Math.round((stroopResult.score / TRIALS) * 100)
    const aqi = Math.min(95, Math.round(44 + acc * 0.38 + (1 - stroopResult.avgRT / 1500) * 18))
    const aqiInterp = aqi >= 72 ? { label: '优秀', color: '#5BAD7A' } : aqi >= 55 ? { label: '良好', color: '#7A9CB5' } : { label: '待提升', color: '#D4A090' }
    return (
      <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }} className="fade-up">
        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>Stroop 测试完成 🎉</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 22, fontWeight: 300 }}>结果已保存至档案</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, maxWidth: 700 }}>
          <div className="gc" style={{ textAlign: 'center', padding: 28 }}>
            <div style={{ fontSize: 66, fontWeight: 700, color: aqiInterp.color, marginBottom: 4 }}>{aqi}</div>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 16, fontWeight: 300 }}>AQI 注意力指数</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {[['准确率', `${acc}%`, '#5BAD7A'], ['错误', stroopResult.errors, '#C95C5C'], ['反应时', `${stroopResult.avgRT}ms`, '#7A9CB5']].map(([l, v, c]) => (
                <div key={String(l)} style={{ background: 'rgba(160,180,200,0.1)', borderRadius: 16, padding: '12px 8px' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: String(c) }}>{v}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3, fontWeight: 300 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="gc">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>✨</div>
              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>灵犀 · 深度解读</div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, padding: '12px', background: 'rgba(160,180,200,0.08)', borderRadius: 14, fontWeight: 300, minHeight: 80, marginBottom: 16 }}>
              {saving ? <span style={{ display: 'inline-flex', gap: 5 }}>{[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)', display: 'inline-block', animation: `dotPulse 1.3s ease ${i*0.22}s infinite` }} />)}</span> : aiReport}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => { setStroopResult(null); setAiReport(''); setPhase('stroop') }} style={{ flex: 1, height: 40, borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>重测</button>
              <button onClick={() => setPhase('select')} style={{ flex: 2, height: 40, borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 500, fontSize: 12, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>返回测评中心</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── Scale test screen ── */
  if (phase.startsWith('scale:')) {
    const scaleId = phase.slice(6)
    const cfg = SCALES.find(s => s.id === scaleId)!
    return (
      <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 28 }}>
          <button onClick={() => setPhase('select')} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit', flexShrink: 0, marginTop: 4 }}>← 返回</button>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{cfg.title}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>📚 {cfg.reference} · DOI: {cfg.doi}</div>
          </div>
        </div>
        <ScaleQuestionnaire scale={cfg} onFinish={(raw, answers) => handleScaleFinish(scaleId, raw, answers)} />
      </div>
    )
  }

  /* ── Scale result screen ── */
  if (phase.startsWith('result:') && interp) {
    const scaleId = phase.slice(7)
    const cfg = SCALES.find(s => s.id === scaleId)!
    return (
      <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }}>
        <ResultCard
          raw={scaleRaw} maxRaw={cfg.maxRaw!}
          interpretation={interp}
          aiReport={aiReport} saving={saving}
          onRetake={() => { setAiReport(''); setInterp(null); setPhase(`scale:${scaleId}`) }}
          onBack={() => { setAiReport(''); setInterp(null); setPhase('select') }}
          scaleName={cfg.shortTitle}
        />
      </div>
    )
  }

  /* ── Select screen ── */
  const stroopTests = TEST_CATALOG.filter(t => t.group === '认知测试')
  const scales = TEST_CATALOG.filter(t => t.group === '自评量表')

  return (
    <div style={{ padding: '40px 44px', maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>智能测评系统</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6, fontWeight: 300 }}>基于国际权威量表 · 全部来自同行评审期刊 · 灵犀 AI 深度解读</div>
      </div>

      {/* ── 认知测试：横向 banner ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>认知测试</div>
        {stroopTests.map(t => (
          <div key={t.id} className="gc" style={{ display: 'grid', gridTemplateColumns: '64px 1fr auto', gap: 24, alignItems: 'center', padding: '22px 26px', background: 'linear-gradient(135deg,rgba(122,156,181,0.10),rgba(127,165,138,0.06))', transition: 'all 0.22s' }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
            <div style={{ width: 64, height: 64, borderRadius: 22, background: `${t.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>{t.ico}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)' }}>{t.title}</span>
                <span style={{ padding: '2px 10px', borderRadius: 50, background: `${t.col}18`, color: t.col, fontSize: 11, fontWeight: 500 }}>{t.tag}</span>
                <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>约 {t.time}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.6, marginBottom: 5 }}>{t.desc}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>📚 {t.ref}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
              {t.actions.map((a, ai) => (
                <button key={ai} onClick={() => {
                  if (a.type === 'stroop-basic') { setAdvanced(false); setPhase('stroop') }
                  else if (a.type === 'stroop-advanced') { setAdvanced(true); setPhase('stroop') }
                }} style={{ padding: '9px 20px', borderRadius: 50, background: ai === 0 ? `linear-gradient(140deg,${t.col},${t.col}cc)` : 'rgba(255,255,255,0.65)', border: ai === 0 ? 'none' : `1px solid ${t.col}44`, color: ai === 0 ? 'white' : t.col, fontWeight: 500, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', boxShadow: ai === 0 ? `0 4px 14px ${t.col}30` : 'none' }}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── 自评量表：3 列卡片网格 ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>自评量表</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>共 {scales.length} 项 · 完成后生成综合报告</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {scales.map(t => (
            <div key={t.id} className="gc" style={{ padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 12, cursor: 'pointer', transition: 'all 0.22s' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ width: 46, height: 46, borderRadius: 15, background: `${t.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{t.ico}</div>
                <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, background: 'rgba(160,180,200,0.14)', borderRadius: 50, padding: '3px 10px' }}>约 {t.time}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 5, lineHeight: 1.3 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65 }}>{t.desc}</div>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.5 }}>📚 {t.ref}</div>
              <button onClick={() => setPhase(`scale:${t.id}`)} style={{ width: '100%', height: 38, borderRadius: 50, background: `linear-gradient(140deg,${t.col},${t.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 4px 14px ${t.col}28`, transition: 'all 0.2s' }}>
                开始量表 →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reference note */}
      <div style={{ padding: '14px 20px', borderRadius: 20, background: 'rgba(160,180,200,0.10)', marginTop: 8 }}>
        <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.9 }}>
          <span style={{ fontWeight: 500, color: 'var(--text2)' }}>量表来源：</span>
          Kessler et al. (2005) Psychol. Med. · Cohen et al. (1983) J. Health Soc. Behav. · Spitzer et al. (2006) Arch. Intern. Med. · Kroenke et al. (2001) J. Gen. Intern. Med. · Brown & Ryan (2003) J. Pers. Soc. Psychol.
          <br />所有测评结果仅供参考，不构成临床诊断。如需专业评估请咨询心理健康人士。
        </div>
      </div>
    </div>
  )
}
