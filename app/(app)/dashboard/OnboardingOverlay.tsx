'use client'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

const BrainVisualization = dynamic(() => import('./BrainVisualization'), { ssr: false })

const STORAGE_KEY = 'xi_onboarded_v1'
const PROFILE_KEY  = 'xi_profile_v1'

// ── 用户画像问题 ────────────────────────────────────────────────
const QUESTIONS = [
  {
    key: 'ageGroup',
    q: '你的年龄段？',
    sub: '帮助我们了解你的认知发展阶段',
    opts: [
      { v: 'u18',  label: '18岁以下', ico: '🎓' },
      { v: '18-25', label: '18–25岁', ico: '📚' },
      { v: '26-35', label: '26–35岁', ico: '💼' },
      { v: '36-50', label: '36–50岁', ico: '👔' },
      { v: '50p',  label: '50岁以上', ico: '🌟' },
    ],
  },
  {
    key: 'goal',
    q: '你来心流岛，主要想解决什么？',
    sub: '选择最符合当前需求的一项',
    opts: [
      { v: 'study',   label: '学习专注力', ico: '📖' },
      { v: 'work',    label: '工作效率',   ico: '💡' },
      { v: 'adhd',    label: 'ADHD 管理',  ico: '🧩' },
      { v: 'emotion', label: '情绪调节',   ico: '😌' },
      { v: 'explore', label: '认知探索',   ico: '🔬' },
    ],
  },
  {
    key: 'challenge',
    q: '目前最困扰你的是？',
    sub: '帮助我们更精准地定制方案',
    opts: [
      { v: 'distract',    label: '容易分心走神', ico: '😵' },
      { v: 'procrastinate', label: '拖延无法开始', ico: '⏰' },
      { v: 'mood',        label: '情绪波动',    ico: '😤' },
      { v: 'memory',      label: '记忆反应变慢', ico: '🧠' },
      { v: 'anxiety',     label: '焦虑影响表现', ico: '😰' },
    ],
  },
]

// ── 推荐逻辑 ───────────────────────────────────────────────────
type Profile = Record<string, string>

type AssRec = { name: string; reason: string; col: string; href: string }
type TrainRec = { name: string; reason: string; ico: string; col: string; href: string }

function getRecommendation(p: Profile): {
  headline: string; message: string
  assessments: AssRec[]; trainings: TrainRec[]
} {
  const stroop: AssRec = { name: 'Stroop 颜色测试', reason: '测量选择性注意力与认知控制', col: '#9B72CF', href: '/assessment' }
  const brief:  AssRec = { name: 'BRIEF-A 执行功能', reason: '全面评估前额叶执行功能水平', col: '#7A9CB5', href: '/assessment' }
  const phq9:   AssRec = { name: 'PHQ-9 情绪基线',   reason: '排查情绪因素对专注的影响',   col: '#7FA58A', href: '/assessment' }
  const gad7:   AssRec = { name: 'GAD-7 焦虑评估',   reason: '了解焦虑程度与注意力关联',   col: '#A99DC8', href: '/assessment' }
  const asrs:   AssRec = { name: 'ASRS 注意力筛查',  reason: 'ADHD 专项注意缺陷评估量表',  col: '#D4A535', href: '/assessment' }
  const pss:    AssRec = { name: 'PSS-10 压力量表',   reason: '量化当前心理压力指数',        col: '#D4A090', href: '/assessment' }

  const forest:  TrainRec = { name: '专注之森',   reason: '持续注意力训练，建立专注习惯', ico: '🌲', col: '#7FA58A', href: '/training' }
  const nback:   TrainRec = { name: '记忆宫殿',   reason: 'N-back 工作记忆训练',          ico: '🏛️', col: '#7A9CB5', href: '/training' }
  const gonogo:  TrainRec = { name: '冲动猎人',   reason: '抑制控制与反应速度训练',       ico: '🚀', col: '#D4A535', href: '/training' }
  const maze:    TrainRec = { name: '决策迷宫',   reason: '认知灵活性与策略切换训练',     ico: '🌀', col: '#A99DC8', href: '/training' }
  const mindful: TrainRec = { name: '正念冥想',   reason: '减压并提升情绪调节能力',       ico: '🌿', col: '#5BAD7A', href: '/mindful' }

  let headline = '为你定制认知成长方案'
  let message = '根据你的情况，我们为你匹配了最适合的起点'
  let assessments: AssRec[] = [stroop, brief, phq9]
  let trainings: TrainRec[] = [forest, nback]

  if (p.goal === 'adhd') {
    headline = '为你定制 ADHD 自我管理方案'
    message = '优先评估注意缺陷相关维度，配合冲动控制专项训练'
    assessments = [asrs, stroop, brief]
    trainings = [gonogo, forest]
  } else if (p.goal === 'emotion') {
    headline = '为你定制情绪健康管理方案'
    message = '从大脑层面理解情绪模式，正念冥想结合认知训练'
    assessments = [phq9, gad7, pss]
    trainings = [mindful, forest]
  } else if (p.goal === 'study') {
    headline = '为你定制学习专注力提升方案'
    message = '重点强化工作记忆与持续注意力，让学习进入心流状态'
    assessments = [stroop, brief, phq9]
    trainings = [nback, forest]
  } else if (p.goal === 'work') {
    headline = '为你定制工作效率提升方案'
    message = '提升执行功能与任务切换能力，高效进入深度工作模式'
    assessments = [stroop, brief, asrs]
    trainings = [forest, gonogo, maze]
  } else if (p.goal === 'explore') {
    headline = '为你定制认知科学探索方案'
    message = '全维度认知画像，系统了解你的大脑优势与待提升区域'
    assessments = [stroop, brief, phq9]
    trainings = [forest, nback, gonogo]
  }

  // 根据困扰微调
  if (p.challenge === 'anxiety' && !assessments.find(a => a.name.includes('GAD'))) {
    assessments = [assessments[0], gad7, assessments[1]]
  }
  if (p.challenge === 'memory' && !trainings.find(t => t.name === '记忆宫殿')) {
    trainings = [nback, ...trainings.slice(0, 2)]
  }
  if (p.challenge === 'mood' && !assessments.find(a => a.name.includes('PHQ'))) {
    assessments[2] = phq9
  }

  return {
    headline, message,
    assessments: assessments.slice(0, 3),
    trainings: trainings.slice(0, 3),
  }
}

// ── Slide 0：个人画像 ──────────────────────────────────────────
function SlideProfile({ onComplete }: { onComplete: (p: Profile) => void }) {
  const [qIdx, setQIdx] = useState(0)
  const [profile, setProfile] = useState<Profile>({})
  const [confirming, setConfirming] = useState<string | null>(null)

  const q = QUESTIONS[qIdx]
  const allDone = QUESTIONS.every(q => profile[q.key])

  const pick = (key: string, val: string) => {
    if (confirming) return
    setConfirming(val)
    const next = { ...profile, [key]: val }
    setProfile(next)
    // Save profile incrementally
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(next)) } catch {}
    setTimeout(() => {
      setConfirming(null)
      if (qIdx < QUESTIONS.length - 1) setQIdx(i => i + 1)
    }, 320)
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* 顶部步骤指示 */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {QUESTIONS.map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 3, borderRadius: 2,
            background: i <= qIdx ? 'var(--sage)' : 'rgba(160,180,200,0.18)',
            transition: 'background 0.4s',
          }} />
        ))}
      </div>

      {/* 问题区 */}
      <div style={{ flex: 1 }}>
        {QUESTIONS.map((question, qi) => qi !== qIdx ? null : (
          <div key={question.key} style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ fontSize: 11, color: 'var(--sage)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 8 }}>
              第 {qi + 1} 题 / 共 {QUESTIONS.length} 题
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 6, lineHeight: 1.3 }}>
              {question.q}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, marginBottom: 20 }}>
              {question.sub}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {question.opts.map(opt => {
                const selected = profile[question.key] === opt.v
                const isConfirming = confirming === opt.v
                return (
                  <button
                    key={opt.v}
                    onClick={() => pick(question.key, opt.v)}
                    style={{
                      flex: '1 0 calc(33% - 10px)', minWidth: 90,
                      padding: '14px 10px', borderRadius: 18,
                      border: `2px solid ${selected ? 'var(--sage)' : 'rgba(160,180,200,0.22)'}`,
                      background: selected ? 'rgba(127,165,138,0.10)' : 'rgba(255,255,255,0.55)',
                      cursor: 'pointer', fontFamily: 'inherit',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7,
                      transition: 'all 0.22s',
                      transform: isConfirming ? 'scale(0.96)' : 'scale(1)',
                      boxShadow: selected ? '0 4px 14px rgba(127,165,138,0.18)' : '0 2px 8px rgba(120,150,200,0.06)',
                    }}
                  >
                    <span style={{ fontSize: 24, lineHeight: 1 }}>{opt.ico}</span>
                    <span style={{ fontSize: 11, fontWeight: selected ? 600 : 400, color: selected ? 'var(--sage)' : 'var(--text2)', textAlign: 'center', lineHeight: 1.3 }}>
                      {opt.label}
                    </span>
                    {selected && <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--sage)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'white' }} />
                    </div>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        {/* 已回答汇总（显示前几题的选择） */}
        {qIdx > 0 && (
          <div style={{ marginTop: 20, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {QUESTIONS.slice(0, qIdx).map(q => {
              const opt = q.opts.find(o => o.v === profile[q.key])
              return opt ? (
                <button key={q.key} onClick={() => setQIdx(QUESTIONS.indexOf(q))} style={{
                  padding: '5px 12px', borderRadius: 50, border: '1px solid rgba(127,165,138,0.3)',
                  background: 'rgba(127,165,138,0.08)', color: 'var(--sage)', fontSize: 11, fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  {opt.ico} {opt.label} <span style={{ opacity: 0.5, fontSize: 10 }}>✎</span>
                </button>
              ) : null
            })}
          </div>
        )}
      </div>

      {allDone && (
        <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 16, background: 'rgba(127,165,138,0.08)', border: '1px solid rgba(127,165,138,0.22)', fontSize: 12, color: 'var(--sage)', fontWeight: 500 }}>
          ✓ 已收集完毕，点击「下一步」查看你的专属方案
        </div>
      )}
    </div>
  )
}

// ── Slide 1–3：教育内容（原 Slide1–3，内容不变）─────────────────

function SlideEducation1() {
  const caps = ['专注力', '工作记忆', '自我控制', '情绪调节', '决策判断', '创造性思维']
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7A9CB5', fontWeight: 600, marginBottom: 12 }}>神经科学基础</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 14, lineHeight: 1.3 }}>大脑最高指挥部</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, marginBottom: 18, fontWeight: 300 }}>
        前额叶皮层（PFC）位于额头正后方，是人类大脑进化最晚、最高级的区域，约占皮层面积的{' '}
        <span style={{ color: '#7A9CB5', fontWeight: 600 }}>29%</span>。
        它是你所有高级认知能力的物质基础——专注、自控、决策、情绪调节，全都由它掌管。
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {caps.map(c => (
          <span key={c} style={{ padding: '5px 14px', borderRadius: 50, background: 'rgba(122,156,181,0.12)', border: '1px solid rgba(122,156,181,0.28)', color: '#7A9CB5', fontSize: 12, fontWeight: 500 }}>{c}</span>
        ))}
      </div>
      <div style={{ padding: '12px 16px', borderRadius: 16, background: 'rgba(127,165,138,0.08)', border: '1px solid rgba(127,165,138,0.22)', fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65 }}>
        🧬 前额叶在 <span style={{ color: 'var(--sage)', fontWeight: 600 }}>25 岁</span>才完全发育成熟，是所有哺乳动物中比例最大的脑区——这是人类独有的认知优势。
      </div>
    </div>
  )
}

function SlideEducation2() {
  const stats = [
    { value: '8秒', label: '人类平均注意力持续时间', sub: '2000年是12秒，15年缩短了1/3', color: '#D4A090' },
    { value: '96次', label: '成年人日均解锁手机', sub: '平均每10分钟一次', color: '#A99DC8' },
    { value: '5倍', label: '当今日均信息接收量', sub: '相当于1986年的5倍', color: '#7A9CB5' },
    { value: '50%', label: '的人注意力不足20分钟', sub: '工作或学习中', color: '#7FA58A' },
  ]
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#D4A090', fontWeight: 600, marginBottom: 12 }}>注意力危机</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 14, lineHeight: 1.3 }}>你的注意力正在被蚕食</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginBottom: 16 }}>
        {stats.map(s => (
          <div key={s.value} style={{ padding: '11px 13px', borderRadius: 14, background: 'rgba(255,255,255,0.55)', border: `1px solid ${s.color}30` }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color, marginBottom: 2 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text)', fontWeight: 500, marginBottom: 2, lineHeight: 1.35 }}>{s.label}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>{s.sub}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '12px 16px', borderRadius: 16, background: 'rgba(122,156,181,0.08)', border: '1px solid rgba(122,156,181,0.22)', fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7 }}>
        好消息是：前额叶的神经可塑性意味着——通过正确的训练，这一切<span style={{ color: '#7A9CB5', fontWeight: 600 }}>可以被改变</span>。
      </div>
    </div>
  )
}

function SlideEducation3() {
  const modules = [
    { ico: '🧠', col: '#7A9CB5', title: 'AI 精准测评', desc: '权威量表 + 神经测试，15分钟生成专属 AQI 报告' },
    { ico: '🎮', col: '#7FA58A', title: '游戏化认知训练', desc: '5款自适应认知游戏，FSRD算法实时调节难度' },
    { ico: '💬', col: '#A99DC8', title: '小注·AI 心理伙伴', desc: '记住你的训练状态，随时倾诉，有温度的陪伴' },
    { ico: '🌿', col: '#5BAD7A', title: '正念冥想训练', desc: 'MBCT/MBSR循证方案，8周增强前额叶调控能力' },
    { ico: '📊', col: '#D4A090', title: '认知图谱仪表盘', desc: 'AQI 趋势曲线、雷达图，实时看见大脑成长' },
  ]
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#A99DC8', fontWeight: 600, marginBottom: 12 }}>产品功能</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 6, lineHeight: 1.3 }}>五大模块，全程陪你重塑大脑</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginBottom: 18, lineHeight: 1.7 }}>
        从测评、训练到冥想，每个模块都有 AI 深度参与，构成完整的认知成长闭环。
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {modules.map((m, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '10px 14px', borderRadius: 16, background: 'rgba(255,255,255,0.55)', border: `1px solid ${m.col}25` }}>
            <div style={{ width: 38, height: 38, borderRadius: 13, background: `${m.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{m.ico}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>{m.title}</div>
              <div style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.55 }}>{m.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Slide 4：专属推荐 ──────────────────────────────────────────
function SlideRecommendation({ profile, onFinish }: { profile: Profile; onFinish: () => void }) {
  const rec = getRecommendation(profile)
  const goalOpt = QUESTIONS[1].opts.find(o => o.v === profile.goal)
  const ageOpt  = QUESTIONS[0].opts.find(o => o.v === profile.ageGroup)

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* 个性化标签 */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {ageOpt && <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 50, background: 'rgba(122,156,181,0.12)', color: '#7A9CB5', fontWeight: 500 }}>{ageOpt.ico} {ageOpt.label}</span>}
        {goalOpt && <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 50, background: 'rgba(127,165,138,0.12)', color: 'var(--sage)', fontWeight: 500 }}>{goalOpt.ico} {goalOpt.label}</span>}
      </div>

      <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 6, lineHeight: 1.3 }}>{rec.headline}</div>
      <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7, marginBottom: 18 }}>{rec.message}</div>

      {/* 推荐测评 */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 8, textTransform: 'uppercase' }}>推荐测评</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {rec.assessments.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 13px', borderRadius: 14, background: `${a.col}0C`, border: `1px solid ${a.col}25` }}>
              <div style={{ width: 28, height: 28, borderRadius: 9, background: `${a.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: a.col, flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 1 }}>{a.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>{a.reason}</div>
              </div>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: a.col, opacity: 0.7 }} />
            </div>
          ))}
        </div>
      </div>

      {/* 推荐训练 */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 8, textTransform: 'uppercase' }}>推荐训练</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {rec.trainings.map((t, i) => (
            <div key={i} style={{ flex: 1, padding: '10px 8px', borderRadius: 14, background: `${t.col}0C`, border: `1px solid ${t.col}25`, textAlign: 'center' }}>
              <div style={{ fontSize: 20, marginBottom: 5 }}>{t.ico}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{t.name}</div>
              <div style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.4 }}>{t.reason}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <Link href="/assessment" onClick={onFinish} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        height: 48, borderRadius: 50, textDecoration: 'none',
        background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)',
        color: 'white', fontWeight: 700, fontSize: 15,
        boxShadow: '0 8px 28px rgba(127,165,138,0.40)',
      }}>
        开始我的专属测评 →
      </Link>
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────
const TOTAL_SLIDES = 5

export default function OnboardingOverlay() {
  const [visible, setVisible]   = useState(false)
  const [slide, setSlide]       = useState(0)
  const [profile, setProfile]   = useState<Profile>({})
  const [brain3P, setBrain3P]   = useState(5)

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) setVisible(true)
    try {
      const saved = localStorage.getItem(PROFILE_KEY)
      if (saved) setProfile(JSON.parse(saved))
    } catch {}
  }, [])

  // 第 0 张幻灯片的 profile 回调
  const handleProfileComplete = (p: Profile) => setProfile(p)

  // 动态大脑进度（slide 4 recommendation）
  useEffect(() => {
    if (slide !== 4) { setBrain3P(5); return }
    setBrain3P(5)
    const t = setTimeout(() => {
      let p = 5
      const iv = setInterval(() => {
        p += 1.2
        if (p >= 82) { clearInterval(iv); setBrain3P(82); return }
        setBrain3P(Math.round(p))
      }, 40)
      return () => clearInterval(iv)
    }, 600)
    return () => clearTimeout(t)
  }, [slide])

  const finish = () => {
    localStorage.setItem(STORAGE_KEY, '1')
    setVisible(false)
  }

  if (!visible) return null

  const profileDone = QUESTIONS.every(q => profile[q.key])

  // 大脑进度 & 说明文字
  const brainProgress =
    slide === 0 ? 30
    : slide === 1 ? 88
    : slide === 2 ? 5
    : slide === 3 ? 55
    : brain3P

  const brainCaption =
    slide === 0 ? '让大脑认识你'
    : slide === 2 ? '持续分心状态下的前额叶'
    : slide === 4 ? (brain3P < 40 ? '训练前…' : brain3P < 70 ? '神经回路重建中…' : '你的成长目标 ✓')
    : null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(242,238,248,0.55)',
      backdropFilter: 'blur(32px)',
      WebkitBackdropFilter: 'blur(32px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      {/* 跳过按钮 */}
      <button onClick={finish} style={{
        position: 'absolute', top: 24, right: 28,
        background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)',
        color: 'var(--text3)', fontSize: 12, padding: '7px 16px',
        borderRadius: 50, cursor: 'pointer', fontFamily: 'inherit',
        boxShadow: '0 2px 8px rgba(120,150,200,0.10)',
      }}>跳过</button>

      {/* 主容器 */}
      <div style={{
        width: '100%', maxWidth: 940,
        background: 'rgba(255,255,255,0.62)',
        backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)',
        border: '1px solid rgba(255,255,255,0.85)',
        borderRadius: 32, overflow: 'hidden',
        display: 'grid', gridTemplateColumns: '300px 1fr',
        boxShadow: '0 8px 60px rgba(120,150,200,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
        maxHeight: '90vh',
      }}>
        {/* 左：大脑 */}
        <div style={{
          background: 'rgba(255,255,255,0.35)',
          borderRight: '1px solid rgba(255,255,255,0.75)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '28px 16px 20px',
        }}>
          <BrainVisualization progress={brainProgress} />
          {brainCaption && (
            <div style={{ marginTop: 4, fontSize: 10, color: slide === 2 ? '#D4A090' : 'var(--sage)', textAlign: 'center', fontWeight: 300 }}>
              {brainCaption}
            </div>
          )}
          {/* 步骤指示 */}
          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', gap: 5 }}>
              {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
                <div key={i} style={{
                  width: i === slide ? 18 : 6, height: 6, borderRadius: 50,
                  background: i === slide ? 'var(--sage)' : i < slide ? 'rgba(127,165,138,0.45)' : 'rgba(160,180,200,0.28)',
                  transition: 'all 0.3s',
                }} />
              ))}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>
              {slide + 1} / {TOTAL_SLIDES}
            </div>
          </div>
        </div>

        {/* 右：内容 */}
        <div style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          {slide === 0 && <SlideProfile onComplete={handleProfileComplete} />}
          {slide === 1 && <SlideEducation1 />}
          {slide === 2 && <SlideEducation2 />}
          {slide === 3 && <SlideEducation3 />}
          {slide === 4 && <SlideRecommendation profile={profile} onFinish={finish} />}

          {/* 导航 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: 5 }}>
              {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
                <div key={i} onClick={() => { if (i < slide || (i === 1 && profileDone)) setSlide(i) }} style={{
                  width: i === slide ? 20 : 7, height: 7, borderRadius: 50,
                  cursor: i <= slide ? 'pointer' : 'default',
                  background: i === slide ? 'var(--sage)' : i < slide ? 'rgba(127,165,138,0.45)' : 'rgba(160,180,200,0.28)',
                  transition: 'all 0.3s',
                }} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {slide > 0 && (
                <button onClick={() => setSlide(s => s - 1)} style={{
                  padding: '10px 22px', borderRadius: 50,
                  background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)',
                  color: 'var(--sage)', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                }}>← 上一步</button>
              )}
              {slide < TOTAL_SLIDES - 1 && (
                <button
                  onClick={() => setSlide(s => s + 1)}
                  disabled={slide === 0 && !profileDone}
                  style={{
                    padding: '10px 28px', borderRadius: 50,
                    background: slide === 0 && !profileDone
                      ? 'rgba(160,180,200,0.25)'
                      : 'linear-gradient(140deg,#7FA58A,#7A9CB5)',
                    border: 'none', color: slide === 0 && !profileDone ? 'var(--text3)' : 'white',
                    fontSize: 13, fontWeight: 600, cursor: slide === 0 && !profileDone ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: slide === 0 && !profileDone ? 'none' : '0 6px 22px rgba(127,165,138,0.32)',
                    transition: 'all 0.3s',
                  }}
                >
                  {slide === 0 ? (profileDone ? '查看专属方案 →' : '请完成选择') : '下一步 →'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
