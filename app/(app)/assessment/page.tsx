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
  // Elapsed timer — starts on first click
  const [elapsed, setElapsed] = useState(0)
  const timerStarted = useRef(false)
  const timerInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => () => { if (timerInterval.current) clearInterval(timerInterval.current) }, [])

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
    // Start elapsed timer on first click
    if (!timerStarted.current) {
      timerStarted.current = true
      const t0 = Date.now()
      timerInterval.current = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 1000)
    }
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
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>
            ⏱ {timerStarted.current ? `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}` : '--:--'}
          </span>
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

  /* ── FAB ── */
  {
    id: 'fab',
    title: '额叶功能评定量表（FAB · 自评改编版）',
    shortTitle: 'FAB 额叶功能',
    reference: 'Dubois et al., Neurology, 2000',
    doi: '10.1212/WNL.55.11.1621',
    timeMin: 7,
    instructions: '以下问题评估与额叶功能相关的日常认知表现。请根据过去一个月的实际情况选择频率。原版FAB由临床医生面对面施测，本版本为自评改编参考版。',
    options: [
      { label: '从不', value: 0 },
      { label: '偶尔', value: 1 },
      { label: '有时', value: 2 },
      { label: '经常', value: 3 },
    ],
    items: [
      '难以找出两件不同事物的相似之处（如苹果和橙子的共同点）',
      '思考时倾向于停留在具体细节，不易抽象归纳规律',
      '难以从不同角度看待同一个问题',
      '在需要快速想出某类词语时（如一分钟内说出尽可能多的动物名），感到缓慢',
      '思维容易"卡住"，难以顺利切换到新的想法或话题',
      '在对话或思考中，常常找不到想说的词语',
      '执行需要特定顺序的动作时容易出错',
      '难以将一系列步骤协调为流畅的行动',
      '在重复执行动作序列时容易失去节奏',
      '被要求做与直觉相反的事时（如"看到我举手你就不动"），很难控制',
      '在需要压制习惯性反应时感到困难',
      '看到某件事就想立即回应，难以等待或暂停',
      '在轮到别人发言时，难以忍住不提前打断',
      '行动常凭冲动而非计划，事后会后悔',
      '在无聊或等待时，控制自己行为（如保持安静）非常困难',
      '看到触手可及的物品时，会不自觉地拿起或使用',
      '在无人指示时，难以主动组织自己的行动',
      '需要他人明确引导才能完成日常计划',
    ],
    scoring: (raw) => {
      if (raw <= 12) return { label: '额叶功能良好', color: '#5BAD7A', range: '0–12分', desc: '自评额叶功能六个核心维度困难较少，表现良好。' }
      if (raw <= 24) return { label: '轻度关注', color: '#7A9CB5', range: '13–24分', desc: '部分额叶功能维度存在轻度困难，建议关注并进行针对性训练。' }
      if (raw <= 36) return { label: '中度困难', color: '#D4AA3A', range: '25–36分', desc: '多个额叶功能维度报告中度困难，建议结合专业评估进一步了解。' }
      return { label: '明显困难', color: '#C95C5C', range: '37–54分', desc: '额叶功能相关困难较多，建议咨询神经心理学或精神科专业人士进行全面评估。' }
    },
    maxRaw: 54,
  },

  /* ── BRIEF-A ── */
  {
    id: 'brief_a',
    title: '执行功能行为评定量表（BRIEF-A）',
    shortTitle: 'BRIEF-A 执行功能',
    reference: 'Roth et al., Psychological Assessment Resources, 2005',
    doi: '10.1037/t36091-000',
    timeMin: 10,
    instructions: '以下陈述描述日常生活中可能遇到的行为和认知困难。请根据过去一个月的实际情况，选择每种情况的发生频率。',
    options: [
      { label: '从不', value: 0 },
      { label: '有时', value: 1 },
      { label: '经常', value: 2 },
    ],
    items: [
      '在不应该说话时也会冲口而出',
      '难以控制冲动行为（如消费、进食、反应）',
      '会做一些让自己事后后悔的冲动行为',
      '不会注意到自己的行为对他人的影响',
      '在完成任务时不会主动检查自己的错误',
      '对自己实际表现的认知与他人的反馈不一致',
      '从一项活动过渡到另一项活动时感到困难',
      '遇到问题时难以想出不同的解决方法',
      '日常惯例被打乱时感到非常不安',
      '因小事情绪波动很大',
      '情绪恢复正常需要很长时间',
      '在压力下难以保持冷静',
      '开始一项任务时需要他人催促或提醒',
      '有想法但很难付诸行动',
      '面对开放性问题时难以着手',
      '做事时容易忘记正在做什么',
      '需要把事情写下来才不会忘记，否则很快忘掉',
      '脑子里同时保存多个信息时容易混乱',
      '做事没有明确的计划或顺序',
      '完成多步骤的任务时感到困难',
      '难以估计完成一项任务需要多长时间',
      '不能及时发现自己在任务中犯了错误',
      '不会评估自己完成任务的效率',
      '工作或生活空间经常杂乱无章，找不到需要的东西',
    ],
    scoring: (raw) => {
      if (raw <= 12) return { label: '执行功能良好', color: '#5BAD7A', range: '0–12分', desc: '执行功能各维度自评表现良好，日常行为调控能力强。' }
      if (raw <= 24) return { label: '轻至中度困难', color: '#7A9CB5', range: '13–24分', desc: '部分执行功能领域存在轻至中度困难，建议有针对性地进行认知训练。' }
      if (raw <= 36) return { label: '中至重度困难', color: '#D4AA3A', range: '25–36分', desc: '多个执行功能领域报告较明显困难，建议寻求专业评估。' }
      return { label: '明显执行功能困难', color: '#C95C5C', range: '37–48分', desc: '执行功能困难广泛且显著，建议尽快寻求神经心理学评估和专业支持。' }
    },
    maxRaw: 48,
  },

  /* ── PSI-20 ── */
  {
    id: 'psi20',
    title: '前额叶症状量表（PSI-20）',
    shortTitle: 'PSI-20 前额叶症状',
    reference: 'Prefrontal Symptom Inventory (adapted)',
    doi: '',
    timeMin: 5,
    instructions: '以下问题评估过去一个月中与前额叶功能相关的症状。请根据症状出现的频率选择最符合你的选项。',
    options: [
      { label: '从不', value: 0 },
      { label: '偶尔（每月1-3次）', value: 1 },
      { label: '有时（每周1-2次）', value: 2 },
      { label: '经常（每周3-5次）', value: 3 },
      { label: '几乎总是（每天）', value: 4 },
    ],
    items: [
      '制定计划后难以坚持执行',
      '在脑海中同时处理多个信息时感到混乱',
      '在没有提示的情况下，忘记原本计划要做的事',
      '遇到挫折时容易出现冲动反应',
      '难以在两项任务之间灵活切换',
      '对周围环境的变化反应过度（如噪音、突发事件）',
      '在需要等待时控制自己的行为非常困难',
      '难以理解抽象概念或比喻',
      '决策时过度依赖规则或惯例，难以灵活应对新情况',
      '在执行复杂任务时容易"迷路"（忘记下一步该做什么）',
      '即使想要停止某种行为，也很难做到',
      '在社交场合难以控制不当言行',
      '对时间的流逝感知不准确（总是低估或高估时间）',
      '难以同时应对多个要求或任务',
      '在压力下思维变得僵化，只能想到一种解决方案',
      '经常在说出或做出某事后立即后悔',
      '难以在没有外部结构（时间表、提醒）的情况下自我管理',
      '注意力容易被无关刺激吸引，脱离当前任务',
      '难以从长远角度考虑行动后果',
      '在疲劳时，上述症状会明显加重',
    ],
    scoring: (raw) => {
      if (raw <= 15) return { label: '前额叶症状极少', color: '#5BAD7A', range: '0–15分', desc: '报告的前额叶相关症状极少，执行控制功能表现良好。' }
      if (raw <= 35) return { label: '轻度症状', color: '#7A9CB5', range: '16–35分', desc: '存在一定程度的前额叶相关症状，建议关注压力管理和认知训练。' }
      if (raw <= 55) return { label: '中度症状', color: '#D4AA3A', range: '36–55分', desc: '前额叶相关症状较为明显，日常功能可能受到影响，建议进一步评估。' }
      return { label: '明显症状', color: '#C95C5C', range: '56–80分', desc: '前额叶相关症状显著且频繁，建议寻求神经心理学或精神科专业评估。' }
    },
    maxRaw: 80,
  },

  /* ── FBI ── */
  {
    id: 'fbi',
    title: '额叶行为量表（FBI）',
    shortTitle: 'FBI 额叶行为',
    reference: 'Kertesz et al., Canadian Journal of Neurological Sciences, 1997',
    doi: '10.1017/S0317167100021399',
    timeMin: 8,
    instructions: '以下问题评估与额叶功能障碍相关的行为。请根据目前实际状况（或与过去相比的变化），评估每种行为的严重程度。',
    options: [
      { label: '无（正常）', value: 0 },
      { label: '轻度（偶尔且轻微）', value: 1 },
      { label: '中度（频繁或明显）', value: 2 },
      { label: '重度（持续且严重影响功能）', value: 3 },
    ],
    items: [
      '淡漠：对平时感兴趣的事情失去动力和热情',
      '自发性减少：需要他人不断推动才能行动',
      '冷漠：对他人或周围发生的事情漠不关心',
      '思维僵化：难以接受不同意见或改变惯常方式',
      '具体化思维：难以理解比喻或隐含意义',
      '个人疏忽：对个人卫生、仪表或健康不再关心',
      '组织混乱：日常事务和环境变得杂乱无章',
      '注意力涣散：难以在任务中保持专注',
      '缺乏自知力：对自身功能变化缺乏认识',
      '言语减少：说话明显减少，词汇量下降',
      '持续重复：言语或行为不断重复',
      '易激惹：对小事过度反应，容易发脾气',
      '不恰当幽默：在不适当场合开玩笑或轻浮行为',
      '判断力差：做出不明智或让人担忧的决定',
      '冲动：在没有充分思考后果的情况下行动',
      '利用行为：不由自主地使用看到的物品',
      '坐立不安：无法安静坐着，频繁走动',
      '脱抑制：在社交场合说出或做出不恰当的事',
      '情绪波动：情绪变化快速且不可预测',
      '行为刻板：坚持固定的日常惯例，极难改变',
      '过度寻求刺激：主动寻找高刺激活动',
      '语言失控：说话不加过滤，经常伤人',
      '依赖性增加：对他人的依赖程度明显增加',
      '自我中心：社交互动中极度关注自身需求',
    ],
    scoring: (raw) => {
      if (raw <= 10) return { label: '行为基本正常', color: '#5BAD7A', range: '0–10分', desc: '报告的额叶相关行为变化较少且轻微，总体功能良好。' }
      if (raw <= 25) return { label: '轻度行为变化', color: '#7A9CB5', range: '11–25分', desc: '存在一些行为变化，但对日常功能影响有限，建议定期关注。' }
      if (raw <= 45) return { label: '中度行为变化', color: '#D4AA3A', range: '26–45分', desc: '行为变化较为明显，可能影响职业和社交功能，建议寻求专业评估。' }
      return { label: '明显行为障碍', color: '#C95C5C', range: '46–72分', desc: '额叶相关行为变化广泛且显著，强烈建议寻求神经科或精神科专业评估。' }
    },
    maxRaw: 72,
  },

  /* ── FrSBe ── */
  {
    id: 'frsbe',
    title: '额叶系统行为量表（FrSBe · 自评版）',
    shortTitle: 'FrSBe 额叶系统行为',
    reference: 'Grace & Malloy, Psychological Assessment Resources, 2001',
    doi: '10.1037/t09262-000',
    timeMin: 10,
    instructions: '以下行为描述了不同类型的日常行为模式。请评估每种行为在目前（近一个月）的符合程度。',
    options: [
      { label: '几乎从不', value: 1 },
      { label: '偶尔', value: 2 },
      { label: '有时', value: 3 },
      { label: '经常', value: 4 },
      { label: '几乎总是', value: 5 },
    ],
    items: [
      '对以前感兴趣的活动提不起劲',
      '需要他人督促才能启动日常任务',
      '对未来缺乏期待或规划',
      '与人交谈时几乎没有情感表达',
      '整天无所事事却不感到烦恼',
      '主动发起社交活动的频率明显减少',
      '对日常事务的结果漠不关心',
      '在不适当的时候说出不合时宜的话',
      '在没有充分考虑后果时就采取行动',
      '在公共场合表现出让人尴尬的行为',
      '无法控制情感冲动（如愤怒、哭泣、大笑）',
      '消费行为冲动，事后后悔',
      '做决定前不考虑别人的感受',
      '在社交场合难以遵守不成文的规矩',
      '会因小事和他人发生冲突',
      '制定计划后很快放弃',
      '做复杂任务时容易搞混步骤顺序',
      '同时处理多项任务时感到不知所措',
      '做一件事到一半，却开始做另一件事',
      '难以从某项活动过渡到另一项活动',
      '时间管理混乱，经常迟到或忘记约定',
      '解决问题时只想到一种方法，缺乏变通',
      '难以评估某个计划是否实际可行',
      '在需要系统性思考时容易放弃',
    ],
    scoring: (raw) => {
      const adj = raw - 24
      if (adj <= 20) return { label: '额叶行为正常', color: '#5BAD7A', range: '低分段', desc: '淡漠、脱抑制、执行功能三个维度均报告较少困难，整体额叶系统行为良好。' }
      if (adj <= 45) return { label: '轻度异常', color: '#7A9CB5', range: '中低分段', desc: '部分维度存在轻度困难，建议关注并适当进行认知训练。' }
      if (adj <= 65) return { label: '中度异常', color: '#D4AA3A', range: '中高分段', desc: '多个维度报告中度困难，建议进行更全面的额叶功能评估。' }
      return { label: '明显异常', color: '#C95C5C', range: '高分段', desc: '额叶系统行为困难广泛且明显，建议寻求专业神经心理学评估。' }
    },
    maxRaw: 120,
  },

  /* ── BRIEF2A ── */
  {
    id: 'brief2a',
    title: '执行功能行为评定量表第二版（BRIEF2A）',
    shortTitle: 'BRIEF2A 执行功能',
    reference: 'Gioia et al., PAR Inc., 2017',
    doi: '10.1037/t64972-000',
    timeMin: 10,
    instructions: '以下陈述描述了日常执行功能的各方面表现。请根据过去一个月的实际情况，评估每种情况发生的频率。',
    options: [
      { label: '从不', value: 0 },
      { label: '有时', value: 1 },
      { label: '经常', value: 2 },
    ],
    items: [
      '在不合时宜的场合大声说出脑中闪过的想法',
      '在规则明确的情况下仍难以控制违规行为',
      '在需要安静时发出不必要的声音或动作',
      '当计划改变时，需要较长时间才能接受',
      '在解决问题时会固执地坚持一种无效的方法',
      '从一项活动转移到另一项时情绪变差',
      '小失败或挫折引发过于强烈的情绪反应',
      '情绪起伏明显，别人难以预料你的反应',
      '在受到批评时极难冷静接受',
      '在没有被催促的情况下难以开始任务',
      '知道要做什么却迟迟无法行动',
      '对于没有明确截止期限的任务拖延特别严重',
      '在阅读长句或段落时，读到后面忘了前面的内容',
      '执行多步骤指令时容易遗漏其中某个步骤',
      '在对话中需要别人重复才能完整接收信息',
      '在开始任务前不做准备，直接动手',
      '完成任务的过程混乱，结果与预期相差甚远',
      '难以将大目标拆解为可执行的小步骤',
      '在交作业或提交报告之前不会检查错误',
      '不清楚自己在某项技能或任务上的实际水平',
      '完成任务后不会反思哪些地方做得不好',
      '书包、桌面、房间经常找不到需要的东西',
      '文件或物品没有固定的存放位置',
      '每次需要某样东西时都要花时间重新寻找',
    ],
    scoring: (raw) => {
      if (raw <= 12) return { label: '执行功能良好', color: '#5BAD7A', range: '0–12分', desc: '执行功能各维度自评表现良好，行为调控和认知灵活性均较强。' }
      if (raw <= 24) return { label: '轻度困难', color: '#7A9CB5', range: '13–24分', desc: '部分执行功能维度存在轻度困难，有针对性的训练可带来改善。' }
      if (raw <= 36) return { label: '中度困难', color: '#D4AA3A', range: '25–36分', desc: '多个执行功能维度报告中度困难，建议咨询心理健康专业人士。' }
      return { label: '明显困难', color: '#C95C5C', range: '37–48分', desc: '执行功能困难广泛，对日常生活影响显著，建议进行专业神经心理评估。' }
    },
    maxRaw: 48,
  },

  /* ── SEA ── */
  {
    id: 'sea',
    title: '社会认知与情绪评估（SEA · 自评版）',
    shortTitle: 'SEA 社会认知',
    reference: 'Trupet et al., Neuropsychological Rehabilitation, 2012 (adapted)',
    doi: '10.1080/09602011.2011.627270',
    timeMin: 8,
    instructions: '以下问题评估社会认知和情绪相关能力。请根据日常生活中的实际表现作答。',
    options: [
      { label: '几乎从不', value: 0 },
      { label: '偶尔', value: 1 },
      { label: '有时', value: 2 },
      { label: '经常', value: 3 },
      { label: '几乎总是', value: 4 },
    ],
    items: [
      '难以理解他人的意图或动机',
      '在对话中难以判断对方说的是字面意思还是讽刺',
      '难以感受到他人的尴尬或不舒服',
      '很难从他人的表情或语气判断对话是否顺利',
      '难以通过面部表情识别对方的情绪',
      '难以理解语气和情绪之间的关联',
      '难以区分愤怒和厌恶等相似情绪',
      '对于中性面孔，倾向于误读为负面情绪',
      '在社交场合不确定哪些行为是恰当的',
      '难以理解某些社会规则或潜规则',
      '说了让他人不舒服的话，事后才意识到',
      '不确定什么情况下该保持沉默',
      '看到他人受苦时内心没有太多感受',
      '难以"站在别人的角度"理解其感受',
      '在别人描述烦恼时，很难有共鸣',
      '他人的情绪状态对你的情绪影响很小',
      '难以识别自己当下的情绪',
      '不确定自己为什么会有某种情绪反应',
      '事后才意识到自己当时处于某种情绪状态',
      '难以用语言描述自己的情绪感受',
    ],
    scoring: (raw) => {
      if (raw <= 15) return { label: '社会认知良好', color: '#5BAD7A', range: '0–15分', desc: '社会认知与情绪理解能力自评表现良好，心理理论、情绪识别和共情能力均较强。' }
      if (raw <= 35) return { label: '轻度困难', color: '#7A9CB5', range: '16–35分', desc: '部分社会认知维度存在轻度困难，正念练习和社交训练可以有所帮助。' }
      if (raw <= 55) return { label: '中度困难', color: '#D4AA3A', range: '36–55分', desc: '多个社会认知维度报告中度困难，建议考虑专业心理咨询或社交技能训练。' }
      return { label: '明显困难', color: '#C95C5C', range: '56–80分', desc: '社会认知困难广泛且明显，建议寻求专业神经心理学评估。' }
    },
    maxRaw: 80,
  },

  /* ── FAB-P ── */
  {
    id: 'fab_p',
    title: '额叶功能评定量表·语音版（FAB-P · 自评改编）',
    shortTitle: 'FAB-P 语言额叶功能',
    reference: 'FAB Phone-based adaptation (McLennan et al.)',
    doi: '',
    timeMin: 6,
    instructions: '以下问题主要评估与语言和沟通情境相关的额叶功能。请根据过去一个月的实际情况作答。',
    options: [
      { label: '从不', value: 0 },
      { label: '偶尔', value: 1 },
      { label: '有时', value: 2 },
      { label: '经常', value: 3 },
      { label: '几乎总是', value: 4 },
    ],
    items: [
      '在对话中突然想不起某个词，需要停顿或绕道描述',
      '难以快速生成某语义类别的词汇（如一分钟内说出10种食物）',
      '话说到一半，忘记自己原本想表达什么',
      '难以理解谚语或惯用表达的含义（如"亡羊补牢"）',
      '在语言类比问题上（如"猫对应动物，玫瑰对应？"）感到困难',
      '难以总结一段话的核心意思',
      '听到一串数字或信息后，很快就忘记',
      '在对话中需要对方重复才能完整记住内容',
      '同时接收多个语言指令时容易混乱',
      '难以忍住不打断别人讲话',
      '即使知道不该说，仍脱口而出某些话',
      '在社交对话中难以把握停顿和轮流的节奏',
      '在找不到合适的词时，难以换一种方式表达同样的意思',
      '在对话话题切换时感到不适应',
      '难以在不同语境（如正式vs.非正式）中调整语言风格',
    ],
    scoring: (raw) => {
      if (raw <= 15) return { label: '语言额叶功能良好', color: '#5BAD7A', range: '0–15分', desc: '与语言和沟通相关的额叶功能表现良好，流利性、灵活性和抑制均较强。' }
      if (raw <= 30) return { label: '轻度困难', color: '#7A9CB5', range: '16–30分', desc: '部分语言相关额叶功能存在轻度困难，语言训练和认知练习可有所帮助。' }
      if (raw <= 45) return { label: '中度困难', color: '#D4AA3A', range: '31–45分', desc: '语言相关额叶功能困难较明显，建议寻求言语-语言治疗师或神经心理学评估。' }
      return { label: '明显困难', color: '#C95C5C', range: '46–60分', desc: '语言额叶功能困难较为广泛，建议进行专业评估以了解具体影响领域。' }
    },
    maxRaw: 60,
  },

  /* ── BADS ── */
  {
    id: 'bads',
    title: '行为学评价测验（BADS · 自评改编版）',
    shortTitle: 'BADS 执行行为',
    reference: 'Wilson et al., Thames Valley Test Company, 1996',
    doi: '10.1037/t41680-000',
    timeMin: 7,
    instructions: '以下问题评估日常生活中的执行功能相关行为。请根据过去一个月遇到这些情况时的实际表现作答。本版本为BADS测验的自评改编。',
    options: [
      { label: '从不', value: 0 },
      { label: '偶尔', value: 1 },
      { label: '有时', value: 2 },
      { label: '经常', value: 3 },
      { label: '几乎总是', value: 4 },
    ],
    items: [
      '在规则改变后，仍按照旧规则行事',
      '学会一套规则后，难以迅速切换到不同的规则',
      '面对需要多步骤的问题，不知从何下手',
      '在解决实际问题时，无法将想法转化为有效行动',
      '面对新奇的实际问题，难以找到创造性解决方案',
      '寻找物品时没有系统性策略，乱找一气',
      '倾向于重复检查已经找过的地方',
      '在大范围区域中找东西时缺乏有效计划',
      '对完成某项任务所需时间的估计严重失准',
      '经常高估或低估事情发生的频率',
      '难以判断某段时间大约经过了多久',
      '在没有明确指令时，难以自行规划做事的顺序',
      '做计划时不考虑限制条件（如时间、资源）',
      '当计划遇到阻碍时，不能灵活调整',
      '同时有多项任务时，难以合理分配时间给每一项',
      '在规定时间内总是无法完成所有要做的事',
      '多任务情境中，会完全忽略某些任务',
      '忘记在特定时间需要做的事（如到时间提醒自己做某事）',
      '记住了要做某件事，却忘了在合适的时机去做',
      '需要在将来执行的任务，常常在时间到来前就忘记',
    ],
    scoring: (raw) => {
      if (raw <= 15) return { label: '执行行为良好', color: '#5BAD7A', range: '0–15分', desc: '日常执行功能行为报告良好，规划、问题解决和时间管理能力均较强。' }
      if (raw <= 35) return { label: '轻度困难', color: '#7A9CB5', range: '16–35分', desc: '部分执行行为维度存在轻度困难，结构化日程和认知训练可以有所帮助。' }
      if (raw <= 55) return { label: '中度困难', color: '#D4AA3A', range: '36–55分', desc: '执行行为困难较为明显，对日常独立性有影响，建议进行专业评估。' }
      return { label: '明显困难', color: '#C95C5C', range: '56–80分', desc: '执行行为困难广泛且显著，建议进行全面的神经心理学评估以制定支持方案。' }
    },
    maxRaw: 80,
  },

  /* ── D-KEFS ── */
  {
    id: 'dkefs',
    title: 'Delis-Kaplan执行功能系统（D-KEFS · 自评改编）',
    shortTitle: 'D-KEFS 执行功能',
    reference: 'Delis, Kaplan & Kramer, Psychological Corporation, 2001',
    doi: '10.1037/t15082-000',
    timeMin: 8,
    instructions: '以下问题评估多个执行功能维度。请根据过去一个月在类似情境中的实际困难程度作答。本版本为D-KEFS九项绩效测验的自评行为改编。',
    options: [
      { label: '从不', value: 0 },
      { label: '偶尔', value: 1 },
      { label: '有时', value: 2 },
      { label: '经常', value: 3 },
      { label: '几乎总是', value: 4 },
    ],
    items: [
      '在需要按顺序查找或处理信息时感到困难',
      '在视觉搜索任务中（如找图中的某个物体）反应缓慢',
      '在需要在字母和数字之间来回切换时容易犯错',
      '难以快速生成以特定字母开头的词语',
      '在需要说出某一类别的多个例子时感到犹豫',
      '在要求交替产出两类别词汇（如蔬菜-水果-蔬菜）时容易混淆',
      '在墨水颜色和文字含义冲突时，很难忽略文字',
      '需要压制一个自动化反应时（如叫颜色而非读词），感到困难',
      '在注意力被分散时，执行指令能力明显下降',
      '难以发现一组事物之间的多种分类方式',
      '对于同一组事物，难以从不同维度进行分类',
      '在解释某种分类标准时，难以用语言清晰表达',
      '解决需要多步骤思考的问题时容易走弯路',
      '在需要提前规划最少步骤的问题时感到困难',
      '在解决问题时容易做出不可撤回的错误决策',
      '难以理解谚语或惯用语的深层含义',
      '在解释比喻或抽象表达时，容易给出过于字面的答案',
      '难以在新情境中应用某条原则或规律',
      '用提问方式寻找答案时，提问效率低、问题不够关键',
      '在缩小问题范围时，倾向于问非常具体而非范畴性的问题',
    ],
    scoring: (raw) => {
      if (raw <= 15) return { label: '执行功能良好', color: '#5BAD7A', range: '0–15分', desc: '多个执行功能维度（流利性、灵活性、抑制、计划）自评表现良好。' }
      if (raw <= 35) return { label: '轻度困难', color: '#7A9CB5', range: '16–35分', desc: '部分执行功能维度存在轻度困难，认知训练和自我监控策略可以有所帮助。' }
      if (raw <= 55) return { label: '中度困难', color: '#D4AA3A', range: '36–55分', desc: '多个执行功能维度报告中度困难，建议寻求专业神经心理学评估。' }
      return { label: '明显困难', color: '#C95C5C', range: '56–80分', desc: '执行功能困难广泛且显著，建议进行全面的神经心理学测验以制定个性化康复方案。' }
    },
    maxRaw: 80,
  },
]

/* ── Scale Questionnaire Component ── */
function ScaleQuestionnaire({ scale, onFinish }: {
  scale: ScaleConfig
  onFinish: (raw: number, answers: number[]) => void
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(Array(scale.items.length).fill(null))
  const [submitted, setSubmitted] = useState(false)
  // Elapsed timer — starts on first answer selection
  const [elapsed, setElapsed] = useState(0)
  const timerStarted = useRef(false)
  const timerInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => () => { if (timerInterval.current) clearInterval(timerInterval.current) }, [])

  const set = (i: number, v: number) => {
    if (!timerStarted.current) {
      timerStarted.current = true
      const t0 = Date.now()
      timerInterval.current = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 1000)
    }
    setAnswers(a => { const n = [...a]; n[i] = v; return n })
  }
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>已完成 {answeredCount} / {scale.items.length} 题</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>
              ⏱ {timerStarted.current ? `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}` : '--:--'}
            </div>
          </div>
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
type Phase = 'select' | 'stroop' | 'stroop-result' | `scale:${string}` | `result:${string}` | 'report'

interface PfcScores { cogCtrl: number; execFunc: number; moodScore: number; anxScore: number; emotionReg: number; pfcScore: number }
interface PfcInterpretation { level: string; labelCN: string; color: string; desc: string }
interface PfcReportData {
  id?: string
  generatedAt: string
  stroopAqi: number; stroopAcc: number; stroopRT: number; stroopType: string
  briefRaw: number; phq9Raw: number; gad7Raw: number
  scores: PfcScores
  interpretation: PfcInterpretation
  narrative: { summary: string; attention: string; executive: string; emotion: string; recommendation: string }
  sourceDates: Record<string, unknown>
}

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
  { id: 'fab',     group: '额叶功能评估', ico: '🧩', title: 'FAB 额叶功能评定',       col: '#7A9CB5', tag: '自评改编', time: '7分钟',  ref: 'Dubois et al., 2000',           desc: '评估概念化、心智灵活性、动作程序、干扰控制、抑制控制和环境自主性六大额叶功能维度。', actions: [{ label: '开始量表', type: 'fab' }] },
  { id: 'brief_a', group: '额叶功能评估', ico: '📋', title: 'BRIEF-A 执行功能行为评定', col: '#9B72CF', tag: '已解锁',  time: '10分钟', ref: 'Roth et al., 2005',            desc: '评估抑制、自我监控、认知灵活性、情绪控制、启动、工作记忆、计划组织九大执行功能维度。', actions: [{ label: '开始量表', type: 'brief_a' }] },
  { id: 'psi20',   group: '额叶功能评估', ico: '🔬', title: 'PSI-20 前额叶症状量表',    col: '#D4A090', tag: '已解锁',  time: '5分钟',  ref: 'Prefrontal Symptom Inventory',  desc: '评估前额叶功能相关的20项核心症状，涵盖规划、工作记忆、冲动控制和认知灵活性。', actions: [{ label: '开始量表', type: 'psi20' }] },
  { id: 'fbi',     group: '额叶功能评估', ico: '🧭', title: 'FBI 额叶行为量表',         col: '#D4AA3A', tag: '已解锁',  time: '8分钟',  ref: 'Kertesz et al., 1997',          desc: '评估24项额叶功能障碍相关行为，分为负性行为（淡漠类）和正性行为（脱抑制类）。', actions: [{ label: '开始量表', type: 'fbi' }] },
  { id: 'frsbe',   group: '额叶功能评估', ico: '📊', title: 'FrSBe 额叶系统行为量表',   col: '#5BAD7A', tag: '已解锁',  time: '10分钟', ref: 'Grace & Malloy, 2001',          desc: '评估淡漠、脱抑制和执行功能障碍三个额叶系统行为维度，含自评和家属评定版。', actions: [{ label: '开始量表', type: 'frsbe' }] },
  { id: 'brief2a', group: '额叶功能评估', ico: '📝', title: 'BRIEF2A 执行功能评定量表', col: '#7FA58A', tag: '已解锁',  time: '10分钟', ref: 'Gioia et al., 2017',             desc: 'BRIEF第二版成人自评，涵盖行为调控和元认知两大指标，共8个临床量表。', actions: [{ label: '开始量表', type: 'brief2a' }] },
  { id: 'sea',     group: '额叶功能评估', ico: '🤝', title: 'SEA 社会认知与情绪评估',   col: '#A99DC8', tag: '自评改编', time: '8分钟',  ref: 'Trupet et al., 2012',           desc: '评估心理理论、面部情绪识别、社交规范理解和情绪共情四大社会认知维度。', actions: [{ label: '开始量表', type: 'sea' }] },
  { id: 'fab_p',   group: '额叶功能评估', ico: '🎙️', title: 'FAB-P 额叶功能·语音版',  col: '#7A9CB5', tag: '自评改编', time: '6分钟',  ref: 'FAB Phone adaptation',          desc: '评估语言流利性、抽象推理、工作记忆和语言抑制控制等额叶语言功能维度。', actions: [{ label: '开始量表', type: 'fab_p' }] },
  { id: 'bads',    group: '额叶功能评估', ico: '🗺️', title: 'BADS 行为学评价测验',     col: '#C95C5C', tag: '自评改编', time: '7分钟',  ref: 'Wilson et al., 1996',           desc: '评估规则转换、行动规划、搜索策略、时间判断和前瞻记忆等执行行为维度。', actions: [{ label: '开始量表', type: 'bads' }] },
  { id: 'dkefs',   group: '额叶功能评估', ico: '⚙️', title: 'D-KEFS 执行功能系统',     col: '#9B72CF', tag: '自评改编', time: '8分钟',  ref: 'Delis et al., 2001',            desc: '基于D-KEFS九项测验改编，覆盖词语流利性、认知灵活性、抑制控制、计划和抽象推理。', actions: [{ label: '开始量表', type: 'dkefs' }] },
]

// ── Report gauge helper ──────────────────────────────────────────────────────
function ReportGauge({ score, color, size = 130 }: { score: number; color: string; size?: number }) {
  const sw = 10
  const r = (size - sw) / 2
  const circ = 2 * Math.PI * r
  const dash = (Math.max(0, Math.min(100, score)) / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(160,180,200,0.14)" strokeWidth={sw} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={sw}
          strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}
          style={{ filter: `drop-shadow(0 0 5px ${color}99)` }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 34, fontWeight: 800, color, lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>/100</div>
      </div>
    </div>
  )
}

function ScoreLine({ pct, color, label, value }: { pct: number; color: string; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ fontSize: 11, color: 'var(--text3)', width: 80, flexShrink: 0 }}>{label}</div>
      <div style={{ flex: 1, height: 6, background: 'rgba(160,180,200,0.14)', borderRadius: 50, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 50, boxShadow: `0 0 6px ${color}60` }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color, width: 36, textAlign: 'right', flexShrink: 0 }}>{value}</div>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function AssessmentPage() {
  const [phase, setPhase] = useState<Phase>('select')
  const [advanced, setAdvanced] = useState(false)
  const [stroopResult, setStroopResult] = useState<{ score: number; errors: number; avgRT: number } | null>(null)
  const [scaleRaw, setScaleRaw] = useState<number>(0)
  const [aiReport, setAiReport] = useState('')
  const [saving, setSaving] = useState(false)
  const [interp, setInterp] = useState<{ label: string; color: string; range: string; desc: string } | null>(null)
  const [completedTypes, setCompletedTypes] = useState<string[]>([])
  const [pfcReport, setPfcReport] = useState<PfcReportData | null>(null)
  const [generatingReport, setGeneratingReport] = useState(false)

  // Load assessment history on mount
  useEffect(() => {
    fetch('/api/assessment').then(r => r.json()).then(d => {
      const types = (d.assessments || []).map((a: { type: string }) => a.type) as string[]
      setCompletedTypes(types)
      const reportRec = (d.assessments || []).find((a: { type: string; results: string }) => a.type === 'pfc_report')
      if (reportRec) {
        try { setPfcReport(JSON.parse(reportRec.results) as PfcReportData) } catch {}
      }
    }).catch(() => {})
  }, [])

  const save = async (type: string, score: number, results: object) => {
    setSaving(true); setAiReport('')
    try {
      const res = await fetch('/api/assessment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, score, results }) })
      const d = await res.json()
      setAiReport(d.assessment?.aiReport || '')
      setCompletedTypes(prev => Array.from(new Set([...prev, type])))
    } catch {}
    setSaving(false)
  }

  const generatePfcReport = async () => {
    setGeneratingReport(true)
    try {
      const res = await fetch('/api/assessment/report', { method: 'POST' })
      const data = await res.json()
      if (data.report?.results) {
        setPfcReport(data.report.results as PfcReportData)
        setPhase('report')
      }
    } catch {}
    setGeneratingReport(false)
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

  /* ── PFC Comprehensive Report Screen ── */
  if (phase === 'report' && pfcReport) {
    const { stroopAqi, stroopAcc, stroopRT, briefRaw, phq9Raw, gad7Raw, scores, interpretation, narrative, generatedAt } = pfcReport
    const date = new Date(generatedAt)
    const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    const reportId = `PFC-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}-${String(date.getHours()).padStart(2,'0')}${String(date.getMinutes()).padStart(2,'0')}`

    const domainMin = Math.min(scores.cogCtrl, scores.execFunc, scores.emotionReg)
    const weakDomain = domainMin === scores.cogCtrl ? '认知控制' : domainMin === scores.execFunc ? '执行功能' : '情绪调节'

    return (
      <div style={{ padding: '32px 44px', maxWidth: 960, margin: '0 auto' }} className="fade-up">
        {/* Back button */}
        <button onClick={() => setPhase('select')} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit', marginBottom: 24 }}>← 返回测评中心</button>

        {/* Report Paper */}
        <div style={{ background: 'rgba(255,255,255,0.72)', border: '1px solid rgba(255,255,255,0.90)', borderRadius: 28, boxShadow: '0 12px 60px rgba(120,150,200,0.14), inset 0 1px 0 rgba(255,255,255,0.9)', overflow: 'hidden' }}>

          {/* ── Report Header ── */}
          <div style={{ background: 'linear-gradient(135deg,#7A9CB5 0%,#7FA58A 100%)', padding: '28px 40px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>🌊</div>
              <div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.12em', fontWeight: 500, textTransform: 'uppercase' }}>心安团队 · XINAN TEAM · 心安团队出品</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'white', marginTop: 2, letterSpacing: 0.3 }}>前额叶皮层功能综合评估报告</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 28, fontSize: 12, color: 'rgba(255,255,255,0.80)', fontWeight: 300 }}>
              <span>报告编号：{reportId}</span>
              <span>评估日期：{dateStr}</span>
              <span>评估工具：Stroop · BRIEF-A · PHQ-9 · GAD-7</span>
            </div>
          </div>

          <div style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: 28 }}>

            {/* ── PFC Composite Score ── */}
            <div style={{ display: 'flex', gap: 32, alignItems: 'center', padding: '24px 28px', background: `linear-gradient(135deg,${interpretation.color}08,${interpretation.color}04)`, borderRadius: 20, border: `1px solid ${interpretation.color}22` }}>
              <ReportGauge score={scores.pfcScore} color={interpretation.color} size={130} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', letterSpacing: '0.10em', textTransform: 'uppercase', fontWeight: 600, marginBottom: 6 }}>前额叶综合认知指数 · PFC-CI</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: interpretation.color, marginBottom: 4 }}>{interpretation.level} — {interpretation.labelCN}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7, marginBottom: 16 }}>{interpretation.desc}</div>
                {/* Domain bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <ScoreLine pct={scores.cogCtrl} color="#7A9CB5" label="认知控制" value={`${scores.cogCtrl}`} />
                  <ScoreLine pct={scores.execFunc} color="#9B72CF" label="执行功能" value={`${scores.execFunc}`} />
                  <ScoreLine pct={scores.emotionReg} color="#7FA58A" label="情绪调节" value={`${scores.emotionReg}`} />
                </div>
              </div>
            </div>

            {/* ── Section divider helper ── */}
            {/* ── Section I: Stroop ── */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid rgba(160,180,200,0.15)' }}>
                <div style={{ width: 28, height: 28, borderRadius: 9, background: 'rgba(122,156,181,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#7A9CB5' }}>Ⅰ</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>认知控制与选择性注意</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>基于 Stroop 色词干扰测试 · MacLeod, 1991</div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, fontSize: 12 }}>
                  <span>AQI <strong style={{ color: '#7A9CB5' }}>{stroopAqi}</strong></span>
                  <span>准确率 <strong style={{ color: '#5BAD7A' }}>{stroopAcc}%</strong></span>
                  <span>反应时 <strong style={{ color: '#7A9CB5' }}>{stroopRT}ms</strong></span>
                  <span style={{ padding: '2px 10px', borderRadius: 50, background: 'rgba(122,156,181,0.12)', color: '#7A9CB5', fontWeight: 600 }}>
                    {scores.cogCtrl >= 80 ? '优秀' : scores.cogCtrl >= 65 ? '良好' : scores.cogCtrl >= 50 ? '中等' : scores.cogCtrl >= 35 ? '偏低' : '较弱'} {scores.cogCtrl}/100
                  </span>
                </div>
              </div>
              {narrative.attention ? (
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, fontWeight: 300, padding: '14px 18px', background: 'rgba(122,156,181,0.06)', borderRadius: 14, borderLeft: '3px solid rgba(122,156,181,0.35)' }}>
                  {narrative.attention}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text3)', fontStyle: 'italic', padding: '10px 0', fontWeight: 300 }}>—</div>
              )}
            </div>

            {/* ── Section II: BRIEF-A ── */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid rgba(160,180,200,0.15)' }}>
                <div style={{ width: 28, height: 28, borderRadius: 9, background: 'rgba(155,114,207,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#9B72CF' }}>Ⅱ</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>执行功能行为评估</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>基于 BRIEF-A 执行功能行为评定量表 · Roth et al., 2005</div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, fontSize: 12 }}>
                  <span>原始分 <strong style={{ color: briefRaw <= 12 ? '#5BAD7A' : briefRaw <= 24 ? '#7A9CB5' : briefRaw <= 36 ? '#D4A535' : '#C95C5C' }}>{briefRaw}/48</strong></span>
                  <span style={{ padding: '2px 10px', borderRadius: 50, background: 'rgba(155,114,207,0.10)', color: '#9B72CF', fontWeight: 600 }}>
                    {briefRaw <= 12 ? '良好' : briefRaw <= 24 ? '轻至中' : briefRaw <= 36 ? '中至重' : '明显'} · {scores.execFunc}/100
                  </span>
                </div>
              </div>
              {narrative.executive ? (
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, fontWeight: 300, padding: '14px 18px', background: 'rgba(155,114,207,0.06)', borderRadius: 14, borderLeft: '3px solid rgba(155,114,207,0.35)' }}>
                  {narrative.executive}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text3)', fontStyle: 'italic', padding: '10px 0', fontWeight: 300 }}>—</div>
              )}
            </div>

            {/* ── Section III: PHQ-9 + GAD-7 ── */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid rgba(160,180,200,0.15)' }}>
                <div style={{ width: 28, height: 28, borderRadius: 9, background: 'rgba(127,165,138,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#7FA58A' }}>Ⅲ</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>情绪健康状态与认知影响</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>基于 PHQ-9（Kroenke, 2001）+ GAD-7（Spitzer, 2006）联合评估</div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, fontSize: 12 }}>
                  <span>PHQ-9 <strong style={{ color: phq9Raw <= 4 ? '#5BAD7A' : phq9Raw <= 9 ? '#7A9CB5' : phq9Raw <= 14 ? '#D4A535' : '#C95C5C' }}>{phq9Raw}/27</strong></span>
                  <span>GAD-7 <strong style={{ color: gad7Raw <= 4 ? '#5BAD7A' : gad7Raw <= 9 ? '#7A9CB5' : gad7Raw <= 14 ? '#D4A535' : '#C95C5C' }}>{gad7Raw}/21</strong></span>
                  <span style={{ padding: '2px 10px', borderRadius: 50, background: 'rgba(127,165,138,0.10)', color: '#7FA58A', fontWeight: 600 }}>
                    情绪调节指数 {scores.emotionReg}/100
                  </span>
                </div>
              </div>
              {narrative.emotion ? (
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, fontWeight: 300, padding: '14px 18px', background: 'rgba(127,165,138,0.06)', borderRadius: 14, borderLeft: '3px solid rgba(127,165,138,0.35)' }}>
                  {narrative.emotion}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text3)', fontStyle: 'italic', padding: '10px 0', fontWeight: 300 }}>—</div>
              )}
            </div>

            {/* ── Summary ── */}
            {narrative.summary && (
              <div style={{ padding: '20px 24px', background: 'rgba(160,180,200,0.08)', borderRadius: 18, border: '1px solid rgba(160,180,200,0.18)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.10em', textTransform: 'uppercase', marginBottom: 10 }}>综合评估结论</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.9, fontWeight: 300 }}>{narrative.summary}</div>
              </div>
            )}

            {/* ── Recommendations ── */}
            {narrative.recommendation && (
              <div style={{ padding: '20px 24px', background: `${interpretation.color}07`, borderRadius: 18, border: `1px solid ${interpretation.color}20` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.10em', textTransform: 'uppercase' }}>干预建议</div>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 50, background: `${interpretation.color}18`, color: interpretation.color, fontWeight: 600 }}>优先改善：{weakDomain}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.9, fontWeight: 300 }}>{narrative.recommendation}</div>
              </div>
            )}

            {/* ── Disclaimer + actions ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, paddingTop: 8, borderTop: '1px solid rgba(160,180,200,0.12)' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.7, flex: 1 }}>
                ⚠️ 本报告由 AI 辅助生成，基于四项标准化量表数据综合分析，仅供自我了解与参考，不构成任何临床诊断。如需专业评估，请咨询持照心理健康专业人士。<br />
                <span style={{ opacity: 0.65 }}>心安团队 AI 评估系统 · {dateStr} · 报告编号 {reportId}</span>
              </div>
              <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
                <button onClick={() => { setGeneratingReport(false); generatePfcReport() }} disabled={generatingReport} style={{ padding: '9px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                  重新生成
                </button>
                <button onClick={() => setPhase('select')} style={{ padding: '9px 22px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 600, fontSize: 12, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  返回测评中心
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    )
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
  const BASIC_IDS = ['stroop', 'brief_a', 'phq9', 'gad7']
  const basicItems = BASIC_IDS.map(id => TEST_CATALOG.find(t => t.id === id)!)
  const advEmotion = TEST_CATALOG.filter(t => ['asrs', 'pss10', 'maas'].includes(t.id))
  const advFrontal = TEST_CATALOG.filter(t => t.group === '额叶功能评估' && t.id !== 'brief_a')

  const isCompleted = (id: string) =>
    id === 'stroop'
      ? completedTypes.includes('stroop') || completedTypes.includes('stroop-advanced')
      : completedTypes.includes(id)
  const completedCount = BASIC_IDS.filter(isCompleted).length
  const allBasicsDone = completedCount === 4

  const startItem = (t: typeof TEST_CATALOG[0]) => {
    if (t.id === 'stroop') { setAdvanced(false); setPhase('stroop') }
    else { setPhase(`scale:${t.id}`) }
  }

  return (
    <div style={{ padding: '40px 44px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>智能测评系统</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6, fontWeight: 300 }}>基于国际权威量表 · 灵犀 AI 深度解读</div>
      </div>

      {/* ══════ 基础测评 ══════ */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>基础测评</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginTop: 3 }}>完成以下 4 项，初步了解你的前额叶功能基线</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            {completedCount > 0 && (
              <div style={{ fontSize: 12, color: completedCount === 4 ? 'var(--sage)' : 'var(--text3)', fontWeight: 500 }}>
                已完成 {completedCount}/4
              </div>
            )}
            <div style={{ fontSize: 12, color: 'var(--sage)', background: 'rgba(127,165,138,0.12)', border: '1px solid rgba(127,165,138,0.22)', padding: '5px 16px', borderRadius: 50, fontWeight: 500, flexShrink: 0 }}>约 15 分钟 · 4 项</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {basicItems.map((t, idx) => {
            const done = isCompleted(t.id)
            return (
            <div key={t.id} className="gc" style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 14, transition: 'all 0.22s', background: done ? `linear-gradient(160deg,${t.col}08,rgba(255,255,255,0.50))` : 'linear-gradient(160deg,rgba(255,255,255,0.55),rgba(245,242,255,0.45))', outline: done ? `1.5px solid ${t.col}30` : 'none' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 50px rgba(120,150,200,0.22)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 44, height: 44, borderRadius: 16, background: `${t.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{t.ico}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {done && <div style={{ fontSize: 11, padding: '2px 8px', borderRadius: 50, background: `${t.col}18`, color: t.col, fontWeight: 600 }}>✓ 已完成</div>}
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: done ? `${t.col}20` : `${t.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: t.col }}>{idx + 1}</div>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 6, lineHeight: 1.3 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65 }}>{t.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>⏱ {t.time}</span>
                <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>{t.ref}</span>
              </div>
              {t.id === 'stroop' ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => { setAdvanced(false); setPhase('stroop') }} style={{ flex: 1, height: 36, borderRadius: 50, background: `linear-gradient(140deg,${t.col},${t.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>标准版</button>
                  <button onClick={() => { setAdvanced(true); setPhase('stroop') }} style={{ flex: 1, height: 36, borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: `1px solid ${t.col}44`, color: t.col, fontWeight: 500, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>进阶版</button>
                </div>
              ) : (
                <button onClick={() => startItem(t)} style={{ width: '100%', height: 38, borderRadius: 50, background: `linear-gradient(140deg,${t.col},${t.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 4px 14px ${t.col}30` }}>
                  开始测评 →
                </button>
              )}
            </div>
          )})}
        </div>

        {/* ══════ 综合报告 CTA ══════ */}
        {allBasicsDone && (
          <div style={{ marginTop: 24, padding: '24px 28px', borderRadius: 22, background: pfcReport ? 'linear-gradient(135deg,rgba(127,165,138,0.10),rgba(122,156,181,0.08))' : 'linear-gradient(135deg,rgba(127,165,138,0.14),rgba(122,156,181,0.10))', border: '1px solid rgba(127,165,138,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#5BAD7A', boxShadow: '0 0 6px rgba(91,173,122,0.6)' }} />
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                  {pfcReport ? '前额叶功能综合报告已生成' : '4 项基础测评已完成 · 可生成综合报告'}
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7 }}>
                {pfcReport
                  ? `基于 Stroop · BRIEF-A · PHQ-9 · GAD-7 综合算法分析 · 前额叶认知指数 PFC-CI：${pfcReport.scores.pfcScore}/100`
                  : '系统将结合四项量表数据，运用神经心理学算法，生成你的前额叶皮层功能正式评估报告'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
              {pfcReport && (
                <button onClick={() => setPhase('report')} style={{ padding: '11px 24px', borderRadius: 50, background: 'rgba(255,255,255,0.72)', border: '1px solid rgba(127,165,138,0.35)', color: 'var(--sage)', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                  查看报告
                </button>
              )}
              <button onClick={generatePfcReport} disabled={generatingReport} style={{ padding: '11px 28px', borderRadius: 50, background: generatingReport ? 'rgba(160,180,200,0.3)' : 'linear-gradient(140deg,#7FA58A,#7A9CB5)', border: 'none', color: generatingReport ? 'var(--text3)' : 'white', fontWeight: 700, fontSize: 13, cursor: generatingReport ? 'not-allowed' : 'pointer', fontFamily: 'inherit', boxShadow: generatingReport ? 'none' : '0 8px 28px rgba(127,165,138,0.35)', transition: 'all 0.25s' }}>
                {generatingReport ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    {[0,1,2].map(i => <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--text3)', display: 'inline-block', animation: `dotPulse 1.3s ease ${i*0.22}s infinite` }} />)}
                    AI 分析中…
                  </span>
                ) : pfcReport ? '重新生成报告' : '生成综合报告 →'}
              </button>
            </div>
          </div>
        )}

        {/* Progress hint when basics not all done */}
        {!allBasicsDone && completedCount > 0 && (
          <div style={{ marginTop: 20, padding: '14px 20px', borderRadius: 16, background: 'rgba(160,180,200,0.08)', border: '1px dashed rgba(160,180,200,0.28)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ height: 5, flex: 1, background: 'rgba(160,180,200,0.15)', borderRadius: 50, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${completedCount / 4 * 100}%`, background: 'linear-gradient(90deg,#7FA58A,#7A9CB5)', borderRadius: 50 }} />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 400, flexShrink: 0 }}>
              再完成 {4 - completedCount} 项即可生成综合报告
            </div>
          </div>
        )}
      </div>

      {/* ══════ 进阶测评 ══════ */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>进阶测评</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginTop: 3 }}>完成基础测评后，按需选择专项深度评估</div>
          </div>
        </div>

        {/* 情绪与认知 */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>情绪与认知</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {advEmotion.map(t => (
              <div key={t.id} className="gc" style={{ padding: '20px 18px', display: 'flex', flexDirection: 'column', gap: 10, transition: 'all 0.22s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div style={{ width: 42, height: 42, borderRadius: 14, background: `${t.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{t.ico}</div>
                  <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300, background: 'rgba(160,180,200,0.14)', borderRadius: 50, padding: '2px 9px' }}>⏱ {t.time}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)', marginBottom: 4, lineHeight: 1.35 }}>{t.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.6 }}>{t.desc}</div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>📚 {t.ref}</div>
                <button onClick={() => startItem(t)} style={{ width: '100%', height: 34, borderRadius: 50, background: `linear-gradient(140deg,${t.col},${t.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 4px 14px ${t.col}28` }}>
                  开始 →
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 额叶功能专项 */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>额叶功能专项</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
            {advFrontal.map(t => (
              <div key={t.id} className="gc" style={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 8, transition: 'all 0.22s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 12, background: `${t.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{t.ico}</div>
                  {t.tag === '自评改编' && <span style={{ fontSize: 9, color: '#D4AA3A', fontWeight: 600, background: 'rgba(212,170,58,0.12)', borderRadius: 50, padding: '1px 7px' }}>改编</span>}
                </div>
                <div style={{ fontWeight: 700, fontSize: 11, color: 'var(--text)', lineHeight: 1.35 }}>{t.title}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>⏱ {t.time}</div>
                <button onClick={() => startItem(t)} style={{ width: '100%', height: 30, borderRadius: 50, background: `linear-gradient(140deg,${t.col},${t.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 10, cursor: 'pointer', fontFamily: 'inherit' }}>
                  开始
                </button>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10, padding: '8px 14px', borderRadius: 12, background: 'rgba(212,170,58,0.08)', fontSize: 11, color: '#D4AA3A', fontWeight: 300 }}>
            ⚠️ 标注"改编"的量表原版需由临床医生面对面施测，自评版仅供参考，不可替代专业评估。
          </div>
        </div>
      </div>

      <div style={{ padding: '12px 18px', borderRadius: 16, background: 'rgba(160,180,200,0.10)', marginTop: 32, fontSize: 12, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.8 }}>
        所有测评结果仅供参考，不构成临床诊断。如结果提示需关注，请咨询专业心理健康人士。
      </div>
    </div>
  )
}
