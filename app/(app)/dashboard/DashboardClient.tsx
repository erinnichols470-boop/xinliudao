'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

const BrainVisualization = dynamic(() => import('./BrainVisualization'), { ssr: false })
const OnboardingOverlay = dynamic(() => import('./OnboardingOverlay'), { ssr: false })

/* ── SVG Arc Ring ── */
function ArcRing({
  pct, color, size, strokeWidth, children,
}: {
  pct: number; color: string; size: number; strokeWidth: number; children?: React.ReactNode
}) {
  const r = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * r
  const dash = (Math.max(0, Math.min(100, pct)) / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <defs>
          <filter id={`glow-${color.replace('#', '')}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(160,180,200,0.10)" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke-dasharray 2s cubic-bezier(.22,.68,0,1.2)', filter: `drop-shadow(0 0 6px ${color}bb)` }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  )
}

/* ── 神经可塑性进度卡（增强版，浅色主题） ── */
type ComponentScores = { trainPct: number; assessPct: number; streakPct: number; flowPct: number }

function PrefrontalBrain({ progress, raw, components }: {
  progress: number
  raw: { trainMin: number; assessCount: number; streakDays: number; flowScore: number }
  components: ComponentScores
}) {
  const phase = progress < 20
    ? { label: '初始激活', desc: '神经回路开始被唤醒，前额叶活跃度逐渐提升', color: '#7A9CB5' }
    : progress < 45
    ? { label: '连接强化', desc: '突触连接持续增强，注意力控制网络逐步激活', color: '#7FAAB0' }
    : progress < 70
    ? { label: '结构重塑', desc: '前额叶灰质密度增加，执行功能显著改善', color: '#7FA895' }
    : { label: '高效运转', desc: '神经可塑性峰值，认知能力全面提升优化', color: '#5BAD7A' }

  const compItems = [
    { label: '训练时长', value: `${raw.trainMin}min`, max: '300min', pct: components.trainPct, color: '#7A9CB5', ico: '⏱' },
    { label: '测评次数', value: `${raw.assessCount}次`, max: '5次', pct: components.assessPct, color: '#7FA58A', ico: '🧠' },
    { label: '连续天数', value: `${raw.streakDays}天`, max: '56天', pct: components.streakPct, color: '#A99DC8', ico: '🔥' },
    { label: '心流质量', value: raw.flowScore ? `${raw.flowScore}` : '—', max: '100', pct: components.flowPct, color: '#D4A535', ico: '✨' },
  ]

  const milestones = [
    { label: '第2周', sub: '激活', th: 20, ico: '⚡', col: '#7A9CB5' },
    { label: '第4周', sub: '强化', th: 45, ico: '🌱', col: '#7FAAB0' },
    { label: '第6周', sub: '重塑', th: 70, ico: '🔥', col: '#7FA895' },
    { label: '第8周', sub: '优化', th: 100, ico: '✨', col: '#5BAD7A' },
  ]

  return (
    <div className="gc" style={{
      marginBottom: 22,
      display: 'grid',
      gridTemplateColumns: '320px 1fr',
      gap: 0,
      overflow: 'hidden',
      background: 'linear-gradient(135deg, rgba(122,156,181,0.06), rgba(127,165,138,0.03))',
    }}>

      {/* Header — spans both columns */}
      <div style={{
        gridColumn: '1 / -1',
        padding: '0 0 16px',
        borderBottom: '1px solid rgba(160,180,200,0.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>神经可塑性进度</div>
          <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300, marginTop: 3, letterSpacing: 0.5 }}>PREFRONTAL CORTEX · NEURAL PLASTICITY</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: phase.color, boxShadow: `0 0 8px ${phase.color}` }} />
          <span style={{ fontSize: 12, color: phase.color, fontWeight: 600, padding: '4px 12px', borderRadius: 50, background: `${phase.color}14` }}>{phase.label}</span>
        </div>
      </div>

      {/* 3D Brain — left column, identical to original */}
      <div style={{ position: 'relative', borderRight: '1px solid rgba(160,180,200,0.12)', marginTop: 16 }}>
        <BrainVisualization progress={progress} />
        <div style={{ position: 'absolute', bottom: 10, left: 0, right: 0, textAlign: 'center', fontSize: 9, color: 'var(--text3)', opacity: 0.5 }}>
          前额叶皮层 · 神经可塑性示意图
        </div>
      </div>

      {/* Right column — arc rings + info */}
      <div style={{ marginTop: 16, padding: '10px 0 0 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>

        {/* Big ring + phase info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <ArcRing pct={progress} color={phase.color} size={148} strokeWidth={11}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: phase.color, lineHeight: 1 }}>{progress}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>/ 100</div>
            </div>
          </ArcRing>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{phase.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7, marginBottom: 14 }}>{phase.desc}</div>
            {/* Inline progress bar */}
            <div style={{ position: 'relative', height: 6, background: 'rgba(160,180,200,0.15)', borderRadius: 50, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg,#7A9CB5,${phase.color})`, borderRadius: 50, transition: 'width 2s cubic-bezier(.22,.68,0,1.2)', boxShadow: `0 0 8px ${phase.color}60` }} />
            </div>
          </div>
        </div>

        {/* 4 component rings — horizontal row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {compItems.map((item, i) => (
            <div key={i} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              padding: '14px 8px', borderRadius: 18,
              background: `${item.color}0A`, border: `1px solid ${item.color}20`,
            }}>
              <ArcRing pct={item.pct} color={item.color} size={64} strokeWidth={6}>
                <span style={{ fontSize: 15 }}>{item.ico}</span>
              </ArcRing>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: item.color, lineHeight: 1, marginBottom: 2 }}>{item.value}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 400 }}>{item.label}</div>
                <div style={{ fontSize: 9, color: 'var(--text3)', opacity: 0.6 }}>/ {item.max}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Milestone Timeline — spans both columns */}
      <div style={{
        gridColumn: '1 / -1',
        padding: '16px 0 0',
        borderTop: '1px solid rgba(160,180,200,0.12)',
        marginTop: 16,
      }}>
        <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: 0.5, marginBottom: 14, fontWeight: 500 }}>8 周训练里程碑</div>
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ position: 'absolute', top: 14, left: '12.5%', right: '12.5%', height: 2, borderRadius: 1, background: 'rgba(160,180,200,0.14)' }} />
          <div style={{
            position: 'absolute', top: 14, left: '12.5%',
            right: `${Math.max(0, 87.5 - (progress / 100) * 75)}%`,
            height: 2, borderRadius: 1,
            background: `linear-gradient(90deg,#7A9CB5,${phase.color})`,
            boxShadow: `0 0 8px ${phase.color}50`,
            transition: 'right 2s cubic-bezier(.22,.68,0,1.2)',
          }} />
          {milestones.map((ms, i) => {
            const reached = progress >= ms.th
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative', zIndex: 1 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: reached ? `${ms.col}18` : 'rgba(160,180,200,0.08)',
                  border: `2px solid ${reached ? ms.col : 'rgba(160,180,200,0.22)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13,
                  boxShadow: reached ? `0 0 10px ${ms.col}60` : 'none',
                  opacity: reached ? 1 : 0.45,
                  transition: 'all 1.2s ease',
                }}>
                  {ms.ico}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: reached ? ms.col : 'var(--text3)', transition: 'color 1.2s', marginBottom: 1 }}>{ms.label}</div>
                  <div style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 300 }}>{ms.sub}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ── Types ── */
type Stats = {
  latestAQI: number | null
  streakDays: number
  totalTrainMinutes: number
  avgFlowScore: number
  assessmentCount: number
  insight: string
  recentTraining: Array<{ gameType: string; score: number; duration: number; createdAt: string }>
  recentAssessments: Array<{ type: string; score: number; createdAt: string; aiReport: string | null }>
}

const gameNames: Record<string, string> = {
  forest: '🌲 专注之森', nback: '🏛️ 记忆宫殿', gonogo: '🚀 冲动猎人', maze: '🌀 决策迷宫', rhythm: '🎵 心流节奏',
}

/* ── Main ── */
export default function DashboardClient({ userName }: { userName: string }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(d => { setStats(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const trainMin = stats?.totalTrainMinutes || 0
  const assessCount = stats?.assessmentCount || 0
  const streakDays = stats?.streakDays || 0
  const flowScore = stats?.avgFlowScore || 0

  const trainContrib = Math.min(45, trainMin * 0.15)
  const assessContrib = Math.min(20, assessCount * 4)
  const streakContrib = Math.min(20, streakDays * 0.357)
  const flowContrib = Math.min(15, flowScore * 0.15)

  const neuroProgress = stats ? Math.min(100, Math.round(trainContrib + assessContrib + streakContrib + flowContrib)) : 0

  const components: ComponentScores = {
    trainPct: (trainContrib / 45) * 100,
    assessPct: (assessContrib / 20) * 100,
    streakPct: (streakContrib / 20) * 100,
    flowPct: (flowContrib / 15) * 100,
  }

  const metrics = stats ? [
    { l: 'AQI 注意力', v: stats.latestAQI != null ? `${stats.latestAQI}` : '—', ico: '🧠', c: '#7A9CB5', bg: 'rgba(122,156,181,0.12)', hint: '最新测评得分' },
    { l: '连续训练', v: `${stats.streakDays}天`, ico: '🔥', c: '#7FA58A', bg: 'rgba(127,165,138,0.12)', hint: '+坚持中' },
    { l: '累计训练', v: `${stats.totalTrainMinutes}min`, ico: '⏱', c: '#A99DC8', bg: 'rgba(169,157,200,0.12)', hint: '总时长' },
    { l: '心流均分', v: stats.avgFlowScore ? `${stats.avgFlowScore}` : '—', ico: '✨', c: '#D4A535', bg: 'rgba(212,165,53,0.12)', hint: '专注状态指数' },
  ] : []

  return (
    <div style={{ padding: '40px 44px', maxWidth: 1180, margin: '0 auto' }}>
      <OnboardingOverlay />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 300, marginBottom: 7 }}>{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)' }}>早安，{userName} ☀️</h1>
          {stats && <p style={{ color: 'var(--text2)', marginTop: 6, fontSize: 14, fontWeight: 300 }}>
            {stats.streakDays > 0 ? <>已连续训练 <span style={{ color: 'var(--sage)', fontWeight: 600 }}>{stats.streakDays}天</span>，继续保持！</> : '今天开始训练吧，大脑在等你！'}
          </p>}
        </div>
        <Link href="/assessment" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 24px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 500, fontSize: 14, textDecoration: 'none', boxShadow: '0 6px 22px rgba(127,165,138,0.38)' }}>🧠 开始测评</Link>
      </div>

      {/* AI Insight — 今日洞察 */}
      <div className="gc" style={{ marginBottom: 22, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 44, height: 44, borderRadius: 16, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(127,165,138,0.35)', fontSize: 20 }}>✨</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 5 }}>灵犀 · 今日洞察</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, fontWeight: 300 }}>
            {loading
              ? <span style={{ display: 'inline-flex', gap: 5 }}>{[0, 1, 2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)', display: 'inline-block', opacity: 0.5, animation: `dotPulse 1.3s ease ${i * 0.22}s infinite` }} />)}</span>
              : (stats?.insight || '欢迎来到心流岛！完成第一次测评，开启你的注意力重塑之旅 🌊')}
          </div>
        </div>
        <Link href="/assessment" style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 13, textDecoration: 'none', flexShrink: 0 }}>开始测评</Link>
      </div>

      {/* 神经可塑性进度 — 今日洞察下方 */}
      {!loading && (
        <PrefrontalBrain
          progress={neuroProgress}
          raw={{ trainMin, assessCount, streakDays, flowScore }}
          components={components}
        />
      )}

      {/* Metric Cards */}
      {!loading && metrics.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, marginBottom: 22 }}>
          {metrics.map((m, i) => (
            <div key={i} className="gc fade-up" style={{ animationDelay: `${i * 0.07}s`, padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 14, background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{m.ico}</div>
                <span style={{ fontSize: 11, color: m.c, background: m.bg, padding: '3px 10px', borderRadius: 50, fontWeight: 500 }}>{m.hint}</span>
              </div>
              <div style={{ fontSize: 30, fontWeight: 700, color: m.c, marginBottom: 3 }}>{m.v}</div>
              <div style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 300 }}>{m.l}</div>
            </div>
          ))}
        </div>
      )}

      {/* Quick start if no data */}
      {!loading && !stats?.latestAQI && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 22 }}>
          {[
            { href: '/assessment', ico: '🧠', title: '开始第一次测评', desc: '了解你的注意力状态', col: '#7A9CB5' },
            { href: '/training', ico: '🎮', title: '尝试训练游戏', desc: '专注之森 · 入门推荐', col: '#7FA58A' },
            { href: '/mindful', ico: '🌿', title: '5分钟呼吸冥想', desc: '放松大脑，开启心流', col: '#A99DC8' },
          ].map(item => (
            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
              <div className="gc" style={{ padding: 24, cursor: 'pointer', transition: 'all 0.25s' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>{item.ico}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{item.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>{item.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Recent Training */}
      {stats && stats.recentTraining.length > 0 && (
        <div className="gc" style={{ marginBottom: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 18 }}>最近训练记录</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {stats.recentTraining.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{gameNames[s.gameType] || s.gameType}</span>
                    <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>{s.score}分 · {Math.round(s.duration / 60)}min · {new Date(s.createdAt).toLocaleDateString('zh-CN')}</span>
                  </div>
                  <div style={{ height: 7, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, s.score)}%`, background: 'linear-gradient(90deg,#7FA58A,#7A9CB5)', borderRadius: 50, transition: 'width 1.4s cubic-bezier(.22,.68,0,1.2)' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Assessments */}
      {stats && stats.recentAssessments.length > 0 && (
        <div className="gc">
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 18 }}>测评历史</div>
          {stats.recentAssessments.map((a, i) => (
            <div key={i} style={{ padding: '14px 0', borderBottom: i < stats.recentAssessments.length - 1 ? '1px solid rgba(160,180,200,0.12)' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>AQI {Math.round(a.score)}分</span>
                <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>{new Date(a.createdAt).toLocaleString('zh-CN')}</span>
              </div>
              {a.aiReport && <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, fontWeight: 300, margin: 0 }}>{a.aiReport}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
