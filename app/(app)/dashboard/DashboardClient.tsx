'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

const BrainVisualization = dynamic(() => import('./BrainVisualization'), { ssr: false })
const OnboardingOverlay = dynamic(() => import('./OnboardingOverlay'), { ssr: false })

/* ── 前额叶 3D 进度卡 ── */
function PrefrontalBrain({ progress }: { progress: number }) {
  const phase = progress < 20
    ? { label: '初始激活', desc: '神经回路开始被唤醒，前额叶活跃度逐渐提升', color: '#7A9CB5' }
    : progress < 45
    ? { label: '连接强化', desc: '突触连接持续增强，注意力控制网络逐步激活', color: '#7FAAB0' }
    : progress < 70
    ? { label: '结构重塑', desc: '前额叶灰质密度增加，执行功能显著改善', color: '#7FA895' }
    : { label: '高效运转', desc: '神经可塑性峰值，认知能力全面提升优化', color: '#5BAD7A' }

  return (
    <div className="gc" style={{ marginBottom: 22, display: 'grid', gridTemplateColumns: '320px 1fr', gap: 0, alignItems: 'stretch', overflow: 'hidden', background: 'linear-gradient(135deg,rgba(122,156,181,0.06),rgba(127,165,138,0.03))' }}>
      {/* 3D 脑图 */}
      <div style={{ position: 'relative', borderRight: '1px solid rgba(160,180,200,0.12)' }}>
        <BrainVisualization progress={progress} />
        <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center', fontSize: 9, color: 'rgba(160,180,200,0.4)', pointerEvents: 'none' }}>
          前额叶皮层 · 神经可塑性示意图
        </div>
      </div>

      {/* 进度信息 */}
      <div style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>神经可塑性进度</div>
            <div style={{ fontSize: 12, color: phase.color, fontWeight: 500 }}>{phase.label}</div>
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, color: phase.color, lineHeight: 1 }}>
            {progress}<span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text3)', marginLeft: 2 }}>/100</span>
          </div>
        </div>

        {/* 进度条 + 里程碑点 */}
        <div style={{ position: 'relative', marginBottom: 18 }}>
          <div style={{ height: 7, background: 'rgba(160,180,200,0.15)', borderRadius: 50, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: `linear-gradient(90deg,#7A9CB5,${phase.color})`, borderRadius: 50, transition: 'width 1.8s cubic-bezier(.22,.68,0,1.2)' }} />
          </div>
          {[25, 50, 75].map(m => (
            <div key={m} style={{ position: 'absolute', top: -3, left: `${m}%`, transform: 'translateX(-50%)', width: 13, height: 13, borderRadius: '50%', background: progress >= m ? phase.color : 'rgba(200,210,220,0.5)', border: '2px solid rgba(255,255,255,0.85)', transition: 'background 1.2s ease, box-shadow 1.2s ease', boxShadow: progress >= m ? `0 0 8px ${phase.color}80` : 'none' }} />
          ))}
        </div>

        <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65, marginBottom: 20 }}>{phase.desc}</div>

        {/* 8 周里程碑 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
          {[
            { label: '第2周', sub: '激活', th: 25, ico: '⚡' },
            { label: '第4周', sub: '强化', th: 50, ico: '🌱' },
            { label: '第6周', sub: '重塑', th: 75, ico: '🔥' },
            { label: '第8周', sub: '优化', th: 100, ico: '✨' },
          ].map(ms => (
            <div key={ms.label} style={{ textAlign: 'center', padding: '9px 6px', borderRadius: 14, background: progress >= ms.th ? 'rgba(127,165,138,0.10)' : 'rgba(160,180,200,0.06)', border: `1px solid ${progress >= ms.th ? 'rgba(127,165,138,0.26)' : 'rgba(160,180,200,0.13)'}`, transition: 'all 1.2s ease' }}>
              <div style={{ fontSize: 16, marginBottom: 3, opacity: progress >= ms.th ? 1 : 0.28, transition: 'opacity 1.2s ease' }}>{ms.ico}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: progress >= ms.th ? phase.color : 'var(--text3)', transition: 'color 1.2s ease', marginBottom: 1 }}>{ms.label}</div>
              <div style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 300 }}>{ms.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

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

export default function DashboardClient({ userName }: { userName: string }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(d => { setStats(d); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  // 神经可塑性进度：训练时长(45) + 测评次数(20) + 连续天数(20) + 心流质量(15) = 100
  // 约 8 周系统训练可达满分：300min + 5次测评 + 56天 + 高心流
  const neuroProgress = stats ? Math.min(100, Math.round(
    Math.min(45, (stats.totalTrainMinutes || 0) * 0.15) +
    Math.min(20, (stats.assessmentCount || 0) * 4) +
    Math.min(20, (stats.streakDays || 0) * 0.357) +
    Math.min(15, (stats.avgFlowScore || 0) * 0.15)
  )) : 0

  const metrics = stats ? [
    { l: 'AQI 注意力', v: stats.latestAQI != null ? `${stats.latestAQI}` : '—', ico: '🧠', c: '#7A9CB5', bg: 'rgba(122,156,181,0.12)', hint: '最新测评得分' },
    { l: '连续训练', v: `${stats.streakDays}天`, ico: '🔥', c: '#7FA58A', bg: 'rgba(127,165,138,0.12)', hint: '+坚持中' },
    { l: '累计训练', v: `${stats.totalTrainMinutes}min`, ico: '⏱', c: '#A99DC8', bg: 'rgba(169,157,200,0.12)', hint: '总时长' },
    { l: '心流均分', v: stats.avgFlowScore ? `${stats.avgFlowScore}` : '—', ico: '✨', c: '#D4A090', bg: 'rgba(212,160,144,0.12)', hint: '专注状态指数' },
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

      {/* AI Insight */}
      <div className="gc" style={{ marginBottom: 22, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 44, height: 44, borderRadius: 16, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(127,165,138,0.35)', fontSize: 20 }}>✨</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 5 }}>灵犀 · 今日洞察</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, fontWeight: 300 }}>
            {loading ? <span style={{ display: 'inline-flex', gap: 5 }}>{[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)', display: 'inline-block', opacity: 0.5, animation: `dotPulse 1.3s ease ${i*0.22}s infinite` }} />)}</span>
              : (stats?.insight || '欢迎来到心流岛！完成第一次测评，开启你的注意力重塑之旅 🌊')}
          </div>
        </div>
        <Link href="/assessment" style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 13, textDecoration: 'none', flexShrink: 0 }}>开始测评</Link>
      </div>

      {/* Metric Cards */}
      {!loading && metrics.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, marginBottom: 22 }}>
          {metrics.map((m, i) => (
            <div key={i} className="gc fade-up" style={{ animationDelay: `${i*0.07}s`, padding: 22 }}>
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

      {/* Prefrontal cortex progress */}
      {!loading && <PrefrontalBrain progress={neuroProgress} />}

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
                    <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>{s.score}分 · {Math.round(s.duration/60)}min · {new Date(s.createdAt).toLocaleDateString('zh-CN')}</span>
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
