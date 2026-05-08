'use client'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

const BrainVisualization = dynamic(() => import('./BrainVisualization'), { ssr: false })

const STORAGE_KEY = 'xi_onboarded_v1'

/* ── Slide 1 ── */
function Slide1() {
  const caps = ['专注力', '工作记忆', '自我控制', '情绪调节', '决策判断', '创造性思维']
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7A9CB5', fontWeight: 600, marginBottom: 12 }}>神经科学基础</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 14, lineHeight: 1.3 }}>大脑最高指挥部</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, marginBottom: 18, fontWeight: 300 }}>
        前额叶皮层（PFC）位于额头正后方，是人类大脑进化最晚、最高级的区域，约占皮层面积的{' '}
        <span style={{ color: '#7A9CB5', fontWeight: 600 }}>29%</span>。
        它是你所有高级认知能力的物质基础——专注、自控、决策、情绪调节，全都由它掌管。
        人类之所以能制定计划、抵抗冲动、想象未来，根本原因是前额叶比其他任何动物都更发达。
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {caps.map(c => (
          <span key={c} style={{ padding: '5px 14px', borderRadius: 50, background: 'rgba(122,156,181,0.12)', border: '1px solid rgba(122,156,181,0.28)', color: '#7A9CB5', fontSize: 12, fontWeight: 500 }}>{c}</span>
        ))}
      </div>
      <div style={{ padding: '12px 16px', borderRadius: 16, background: 'rgba(127,165,138,0.08)', border: '1px solid rgba(127,165,138,0.22)', fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65 }}>
        🧬 前额叶在 <span style={{ color: 'var(--sage)', fontWeight: 600 }}>25 岁</span>才完全发育成熟，是所有哺乳动物中比例最大的脑区——这是人类独有的认知优势，也是最值得好好保护的地方。
      </div>
    </div>
  )
}

/* ── Slide 2 ── */
function Slide2() {
  const stats = [
    { value: '8秒', label: '人类平均注意力持续时间', sub: '2000年是12秒，15年缩短了1/3', src: 'Microsoft Canada, 2015', color: '#D4A090' },
    { value: '96次', label: '成年人日均解锁手机', sub: '平均每10分钟一次', src: 'Asurion, 2019', color: '#A99DC8' },
    { value: '5倍', label: '当今日均信息接收量', sub: '相当于174份报纸，是1986年的5倍', src: 'UC San Diego', color: '#7A9CB5' },
    { value: '50%', label: '的人注意力不足20分钟', sub: '工作或学习中', src: 'Gloria Mark, UC Irvine', color: '#7FA58A' },
  ]
  const checks = [
    '看书超过 15 分钟就走神',
    '明明该做正事，就是忍不住拿手机',
    '制定了计划，但总是无法执行',
    '和别人说话时脑子飘走',
    '睡前刷手机，停不下来',
  ]
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#D4A090', fontWeight: 600, marginBottom: 12 }}>注意力危机</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 14, lineHeight: 1.3 }}>你的注意力正在被蚕食</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginBottom: 16 }}>
        {stats.map(s => (
          <div key={s.value} style={{ padding: '11px 13px', borderRadius: 14, background: 'rgba(255,255,255,0.55)', border: `1px solid ${s.color}30`, boxShadow: '0 2px 10px rgba(120,150,200,0.06)' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color, marginBottom: 2 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text)', fontWeight: 500, marginBottom: 2, lineHeight: 1.35 }}>{s.label}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.4 }}>{s.sub} · {s.src}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, marginBottom: 8 }}>你是否也有这些体验？</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {checks.map((c, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 12, color: 'var(--text2)', fontWeight: 300 }}>
            <div style={{ width: 15, height: 15, borderRadius: 4, border: '1px solid rgba(160,180,200,0.4)', flexShrink: 0 }} />
            {c}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Slide 3 ── */
function Slide3({ onFinish }: { onFinish: () => void }) {
  const research = [
    {
      cite: 'Tang et al. · Nature Reviews Neuroscience · 2015',
      scientific: '8周系统训练后，前额叶灰质厚度增加 2–3%，注意力改善显著（r=0.72）',
      plain: '就像肌肉练了会变粗——大脑练了，会真实地、物理地变厚。用 MRI 能拍出来的那种变厚。',
      color: '#7FA58A',
    },
    {
      cite: 'Jaeggi et al. · PNAS · 2008',
      scientific: '工作记忆训练提升流体智力，效应量 d=0.40，具有跨任务迁移效应',
      plain: '练专注不只是「更能集中注意力」，连解题、学新东西、临场创意都跟着变强——整个认知系统联动升级。',
      color: '#7A9CB5',
    },
    {
      cite: 'Hebb 定律 · 神经科学基石 · 1949',
      scientific: 'Neurons that fire together, wire together',
      plain: '每次你专注完成一件事，参与的神经连接就变粗一点。坚持练，它们越来越粗、越来越快——这是物理上真实发生在你脑子里的变化。',
      color: '#A99DC8',
    },
  ]
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7FA58A', fontWeight: 600, marginBottom: 12 }}>神经可塑性</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 14, lineHeight: 1.3 }}>大脑可以被重新塑造</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 22 }}>
        {research.map((r, i) => (
          <div key={i} style={{ padding: '12px 15px', borderRadius: 16, background: 'rgba(255,255,255,0.55)', border: `1px solid ${r.color}28`, boxShadow: '0 2px 10px rgba(120,150,200,0.06)' }}>
            <div style={{ fontSize: 10, color: r.color, fontWeight: 600, marginBottom: 4, letterSpacing: '0.03em' }}>{r.cite}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, marginBottom: 6, lineHeight: 1.55, fontStyle: 'italic' }}>{r.scientific}</div>
            <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 400, lineHeight: 1.65 }}>
              <span style={{ color: r.color }}>💡 </span>{r.plain}
            </div>
          </div>
        ))}
      </div>
      <Link href="/assessment" onClick={onFinish} style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: 48, borderRadius: 50, textDecoration: 'none',
        background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)',
        color: 'white', fontWeight: 700, fontSize: 15,
        boxShadow: '0 8px 28px rgba(127,165,138,0.40)',
        letterSpacing: '0.02em',
      }}>
        开始我的第一次测评 →
      </Link>
    </div>
  )
}

/* ── Main overlay ── */
export default function OnboardingOverlay() {
  const [visible, setVisible] = useState(false)
  const [slide, setSlide] = useState(0)
  const [brain3Progress, setBrain3Progress] = useState(5)

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) setVisible(true)
  }, [])

  useEffect(() => {
    if (slide !== 2) { setBrain3Progress(5); return }
    setBrain3Progress(5)
    const t = setTimeout(() => {
      let p = 5
      const iv = setInterval(() => {
        p += 1.2
        if (p >= 82) { clearInterval(iv); setBrain3Progress(82); return }
        setBrain3Progress(Math.round(p))
      }, 40)
      return () => clearInterval(iv)
    }, 700)
    return () => clearTimeout(t)
  }, [slide])

  const finish = () => {
    localStorage.setItem(STORAGE_KEY, '1')
    setVisible(false)
  }

  if (!visible) return null

  const brainProgress = slide === 0 ? 88 : slide === 1 ? 5 : brain3Progress
  const brainCaption = slide === 1
    ? '持续分心状态下的前额叶'
    : slide === 2
    ? brain3Progress < 40 ? '训练前…' : brain3Progress < 70 ? '神经回路重建中…' : '8周后的前额叶 ✓'
    : null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      /* 透明磨砂，让身后的暖色渐变背景透出来 */
      background: 'rgba(242,238,248,0.55)',
      backdropFilter: 'blur(32px)',
      WebkitBackdropFilter: 'blur(32px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      {/* 跳过 */}
      <button onClick={finish} style={{
        position: 'absolute', top: 24, right: 28,
        background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)',
        color: 'var(--text3)', fontSize: 12, padding: '7px 16px',
        borderRadius: 50, cursor: 'pointer', fontFamily: 'inherit',
        boxShadow: '0 2px 8px rgba(120,150,200,0.10)',
      }}>跳过</button>

      {/* 主容器：使用和页面一致的玻璃卡片样式 */}
      <div style={{
        width: '100%', maxWidth: 920,
        background: 'rgba(255,255,255,0.62)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        border: '1px solid rgba(255,255,255,0.85)',
        borderRadius: 32, overflow: 'hidden',
        display: 'grid', gridTemplateColumns: '310px 1fr',
        boxShadow: '0 8px 60px rgba(120,150,200,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
      }}>
        {/* 左：脑图 */}
        <div style={{
          background: 'rgba(255,255,255,0.35)',
          borderRight: '1px solid rgba(255,255,255,0.75)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '28px 16px 20px',
        }}>
          <BrainVisualization progress={brainProgress} />
          {brainCaption && (
            <div style={{ marginTop: 4, fontSize: 10, color: slide === 1 ? '#D4A090' : 'var(--sage)', textAlign: 'center', fontWeight: 300 }}>
              {brainCaption}
            </div>
          )}
          <div style={{ marginTop: 20, fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>
            {slide + 1} / 3
          </div>
        </div>

        {/* 右：内容 */}
        <div style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column' }}>
          {slide === 0 && <Slide1 />}
          {slide === 1 && <Slide2 />}
          {slide === 2 && <Slide3 onFinish={finish} />}

          {/* 导航 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 28 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {[0, 1, 2].map(i => (
                <div key={i} onClick={() => setSlide(i)} style={{
                  width: i === slide ? 22 : 8, height: 8, borderRadius: 50,
                  cursor: 'pointer', transition: 'all 0.3s ease',
                  background: i === slide ? 'var(--sage)' : 'rgba(160,180,200,0.35)',
                }} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {slide > 0 && (
                <button onClick={() => setSlide(s => s - 1)} style={{
                  padding: '10px 22px', borderRadius: 50,
                  background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)',
                  color: 'var(--sage)', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: '0 2px 8px rgba(120,150,200,0.10)',
                }}>← 上一步</button>
              )}
              {slide < 2 && (
                <button onClick={() => setSlide(s => s + 1)} style={{
                  padding: '10px 28px', borderRadius: 50,
                  background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)',
                  border: 'none', color: 'white', fontSize: 13, fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: '0 6px 22px rgba(127,165,138,0.32)',
                }}>下一步 →</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
