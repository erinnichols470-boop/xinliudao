'use client'
import { useState, useEffect, useRef } from 'react'

/* ── Breathing Session ── */
function BreathSession({ onBack }: { onBack: () => void }) {
  const [active, setActive] = useState(false)
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale')
  const [secs, setSecs] = useState(0)
  const [circSz, setCircSz] = useState(160)
  const [distracts, setDistracts] = useState(0)

  useEffect(() => {
    if (!active) return
    const phases = [{ n: 'inhale', dur: 4, sz: 206 }, { n: 'hold', dur: 2, sz: 206 }, { n: 'exhale', dur: 6, sz: 156 }] as const
    let pi = 0; let el = 0
    setPhase(phases[0].n); setCircSz(phases[0].sz)
    const iv = setInterval(() => {
      el++
      if (el >= phases[pi].dur) { el = 0; pi = (pi + 1) % phases.length; setPhase(phases[pi].n); setCircSz(phases[pi].sz) }
      setSecs(s => s + 1)
    }, 1000)
    return () => clearInterval(iv)
  }, [active])

  const phCol = { inhale: '#7A9CB5', hold: '#A99DC8', exhale: '#7FA58A' }
  const phLab = { inhale: '吸气 ···', hold: '屏息 ···', exhale: '呼气 ···' }

  const finish = async () => {
    if (secs > 10) {
      await fetch('/api/mindful', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'breath', duration: secs }) }).catch(() => {})
    }
    onBack()
  }

  return (
    <div style={{ padding: '60px 44px', maxWidth: 640, margin: '0 auto', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} className="fade-in">
      <button onClick={finish} style={{ marginBottom: 36, padding: '9px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 结束冥想{secs > 0 && ` · 已进行 ${secs}s`}</button>
      {!active ? (
        <>
          <div style={{ fontSize: 56, marginBottom: 24, animation: 'floatY 4s ease-in-out infinite' }}>🌬️</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>呼吸觉察冥想</h2>
          <p style={{ color: 'var(--text2)', marginBottom: 32, fontWeight: 300, lineHeight: 1.7 }}>跟随节奏球呼吸：4秒吸气 · 2秒屏息 · 6秒呼气<br />感到走神时点击下方按钮记录</p>
          <button onClick={() => setActive(true)} style={{ padding: '14px 40px', borderRadius: 50, background: 'linear-gradient(140deg,#7A9CB5,#92B0C6)', color: 'white', fontWeight: 600, fontSize: 16, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(122,156,181,0.38)' }}>开始冥想</button>
        </>
      ) : (
        <>
          <div style={{ marginBottom: 8, color: 'var(--text3)', fontSize: 14, fontWeight: 300 }}>呼吸觉察冥想</div>
          <div style={{ fontSize: 20, fontWeight: 500, color: phCol[phase], marginBottom: 50, transition: 'color 2s', letterSpacing: '0.06em' }}>{phLab[phase]}</div>
          <div style={{ position: 'relative', width: 280, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 48 }}>
            {[1.6, 1.35, 1.12].map((scale, i) => (
              <div key={i} style={{ position: 'absolute', width: circSz * scale, height: circSz * scale, borderRadius: '50%', border: `1px solid ${phCol[phase]}`, opacity: 0.12 - i * 0.03, transition: 'all 4s ease-in-out', pointerEvents: 'none' }} />
            ))}
            <div style={{ width: circSz, height: circSz, borderRadius: '50%', background: `radial-gradient(circle, ${phCol[phase]}28, ${phCol[phase]}08)`, border: `1.5px solid ${phCol[phase]}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${circSz * 0.5}px ${phCol[phase]}18`, transition: 'all 4s ease-in-out' }}>
              <div style={{ fontSize: 38 }}>🌬️</div>
            </div>
          </div>
          <div style={{ fontSize: 14, color: 'var(--text3)', fontWeight: 300, marginBottom: 24 }}>4秒吸气 · 2秒屏息 · 6秒呼气</div>
          <div className="gc" style={{ display: 'inline-block', padding: '14px 22px' }}>
            <span style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>感到走神？</span>
            <button onClick={() => setDistracts(d => d + 1)} style={{ border: 'none', background: 'transparent', color: 'var(--sage)', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, marginLeft: 6 }}>点击记录</button>
            <span style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 300, marginLeft: 6 }}>· 已走神 {distracts} 次</span>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Body Scan Session ── */
const BODY_STEPS = [
  { area: '脚趾', dur: 45, prompt: '将注意力轻轻带到脚趾。无论感受到什么——温暖、压力或细微的刺痛——只是觉察，不需要改变它。如果完全感觉不到，这也完全正常。' },
  { area: '脚掌与脚跟', dur: 45, prompt: '慢慢将觉知移向整个脚掌，包括脚弓和脚跟。感受脚与地面或床面接触的压力和温度。' },
  { area: '小腿', dur: 45, prompt: '让觉知沿着脚踝向上移动，到达小腿。感受这里的肌肉，觉察任何紧张或放松。随着每次呼气，让小腿更沉、更重。' },
  { area: '膝盖与大腿', dur: 50, prompt: '将注意力移向膝关节和大腿。感受大腿的重量和支撑感。如果有任何紧张，随着呼气轻轻释放。' },
  { area: '骨盆与臀部', dur: 40, prompt: '将觉知带到骨盆区域。感受骨盆的重量，以及它与座椅或床面的接触感。允许这里的肌肉放松。' },
  { area: '腹部', dur: 50, prompt: '将注意力移向腹部。觉察呼吸时腹部的起伏——吸气时微微隆起，呼气时轻柔回落。无需改变呼吸，只是观察。' },
  { area: '胸部与心脏', dur: 50, prompt: '感受胸部区域，觉察心跳和呼吸时胸廓的扩张与收缩。可以把手放在心口，感受心跳的节律。' },
  { area: '下背与脊柱', dur: 50, prompt: '将觉知移向后背，从腰部向上感受整条脊柱。觉察脊柱的支撑，以及背部肌肉的紧张程度。' },
  { area: '双肩', dur: 55, prompt: '将注意力带到双肩。肩膀是最常积累紧张的地方。觉察这里是否有任何沉重感或酸痛。随着每次呼气，感受肩膀缓缓下沉和放松。' },
  { area: '双臂与双手', dur: 50, prompt: '让觉知从肩膀流向上臂、肘部、前臂，直到手掌和每根手指。感受指尖的温度和细微感觉。' },
  { area: '颈部与喉咙', dur: 40, prompt: '将注意力带到颈部和喉咙。感受这里的重量与柔软。颈部支撑着头部，觉察它是否需要一些放松。' },
  { area: '下颌与面部', dur: 50, prompt: '觉察下颌是否紧咬，让它轻轻放松。感受脸颊、嘴唇、鼻腔和眼周的肌肉，随着呼气，让整个面部松软下来。' },
  { area: '头顶与大脑', dur: 40, prompt: '将觉知扩展到头部，感受头皮和颅骨。想象大脑也在这一刻休息，让思绪暂时安静。' },
  { area: '整个身体', dur: 70, prompt: '现在，将觉知扩展到整个身体——从脚趾到头顶。感受身体作为一个完整整体的存在。允许全身进入深度放松的状态。在心里对你的身体说声谢谢。' },
] as const

function BodyScanSession({ onBack }: { onBack: () => void }) {
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [secsLeft, setSecsLeft] = useState<number>(BODY_STEPS[0].dur)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const [totalSecs, setTotalSecs] = useState(0)
  const stepRef = useRef(0)
  const secsInStepRef = useRef(0)

  useEffect(() => {
    if (!started || paused || done) return
    const id = setInterval(() => {
      secsInStepRef.current++
      setTotalSecs(s => s + 1)
      const cur = stepRef.current
      if (secsInStepRef.current >= BODY_STEPS[cur].dur) {
        secsInStepRef.current = 0
        const next = cur + 1
        if (next >= BODY_STEPS.length) {
          setDone(true)
        } else {
          stepRef.current = next
          setStep(next)
          setSecsLeft(BODY_STEPS[next].dur)
        }
      } else {
        setSecsLeft(BODY_STEPS[cur].dur - secsInStepRef.current)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [started, paused, done])

  useEffect(() => {
    if (done && totalSecs > 30) {
      fetch('/api/mindful', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'body_scan', duration: totalSecs }) }).catch(() => {})
    }
  }, [done])

  const totalDur = BODY_STEPS.reduce((s, b) => s + b.dur, 0)
  const overallPct = Math.min(100, Math.round((totalSecs / totalDur) * 100))
  const stepPct = Math.round(((BODY_STEPS[step].dur - secsLeft) / BODY_STEPS[step].dur) * 100)
  const stepCol = '#A99DC8'

  if (done) return (
    <div style={{ padding: '80px 44px', maxWidth: 600, margin: '0 auto', textAlign: 'center' }} className="fade-in">
      <div style={{ fontSize: 64, marginBottom: 20 }}>✨</div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>身体扫描完成</h2>
      <p style={{ color: 'var(--text2)', marginBottom: 10, fontWeight: 300, lineHeight: 1.7 }}>你已完成全身 {BODY_STEPS.length} 个区域的觉察扫描。</p>
      <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 36, fontWeight: 300 }}>内感受能力在每一次练习中悄然提升，帮助大脑更好地调节情绪与压力。</p>
      <button onClick={onBack} style={{ padding: '14px 40px', borderRadius: 50, background: 'linear-gradient(140deg,#A99DC8,#7FA58A)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(169,157,200,0.35)' }}>返回冥想中心</button>
    </div>
  )

  return (
    <div style={{ padding: '36px 44px', maxWidth: 740, margin: '0 auto' }} className="fade-in">
      <button onClick={onBack} style={{ marginBottom: 26, padding: '9px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>
        ← 结束冥想{totalSecs > 0 && ` · ${Math.floor(totalSecs / 60)}分${totalSecs % 60}秒`}
      </button>

      {!started ? (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 60, marginBottom: 22, animation: 'floatY 4s ease-in-out infinite' }}>🔍</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>身体扫描冥想</h2>
          <p style={{ color: 'var(--text2)', marginBottom: 10, fontWeight: 300, lineHeight: 1.7, maxWidth: 420, margin: '0 auto 10px' }}>以正念方式逐步扫描全身 {BODY_STEPS.length} 个区域，增强内感受能力，释放深层紧张，改善情绪调节。</p>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 36, fontWeight: 300 }}>预计时长约 10 分钟 · 基于 MBSR 内感受理论（Farb et al., 2013）</p>
          <button onClick={() => { setStarted(true); setSecsLeft(BODY_STEPS[0].dur) }} style={{ padding: '14px 44px', borderRadius: 50, background: 'linear-gradient(140deg,#A99DC8,#B8ADDA)', color: 'white', fontWeight: 600, fontSize: 16, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(169,157,200,0.38)' }}>开始扫描</button>
        </div>
      ) : (
        <>
          {/* Overall progress */}
          <div className="gc" style={{ padding: '14px 20px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>整体进度</span>
                <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>{step + 1} / {BODY_STEPS.length} 区域 · {overallPct}%</span>
              </div>
              <div style={{ height: 5, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${overallPct}%`, background: 'linear-gradient(90deg,#A99DC8,#7FA58A)', borderRadius: 50, transition: 'width 1s' }} />
              </div>
            </div>
          </div>

          {/* Area chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22, justifyContent: 'center' }}>
            {BODY_STEPS.map((bs, i) => (
              <span key={i} style={{ padding: '3px 11px', borderRadius: 50, fontSize: 11, fontWeight: i === step ? 600 : 300, background: i < step ? 'rgba(127,165,138,0.15)' : i === step ? 'linear-gradient(140deg,#A99DC8,#B8ADDA)' : 'rgba(160,180,200,0.12)', color: i < step ? 'var(--sage)' : i === step ? 'white' : 'var(--text3)', transition: 'all 0.3s' }}>
                {i < step ? '✓ ' : ''}{bs.area}
              </span>
            ))}
          </div>

          {/* Current area card */}
          <div className="gc" style={{ padding: '32px 36px', textAlign: 'center', marginBottom: 18, background: 'rgba(169,157,200,0.08)', borderColor: 'rgba(169,157,200,0.28)' }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: stepCol, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, opacity: 0.7 }}>当前区域</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: stepCol, marginBottom: 16 }}>{BODY_STEPS[step].area}</div>
            <div style={{ height: 4, background: 'rgba(169,157,200,0.15)', borderRadius: 50, overflow: 'hidden', maxWidth: 180, margin: '0 auto 22px' }}>
              <div style={{ height: '100%', width: `${stepPct}%`, background: 'linear-gradient(90deg,#A99DC8,#7FA58A)', borderRadius: 50, transition: 'width 1s' }} />
            </div>
            <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.9, fontWeight: 300, maxWidth: 500, margin: '0 auto 22px' }}>
              {BODY_STEPS[step].prompt}
            </div>
            <div style={{ fontSize: 36, fontWeight: 700, color: 'var(--text3)', letterSpacing: '-1px' }}>{secsLeft}s</div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <button onClick={() => setPaused(p => !p)} style={{ padding: '10px 26px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--mist)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>
              {paused ? '▶ 继续' : '⏸ 暂停'}
            </button>
            {step + 1 < BODY_STEPS.length && (
              <button onClick={() => { secsInStepRef.current = 0; const next = stepRef.current + 1; stepRef.current = next; setStep(next); setSecsLeft(BODY_STEPS[next].dur) }} style={{ padding: '10px 26px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--text3)', fontWeight: 300, fontSize: 13, fontFamily: 'inherit' }}>
                跳至下一区域 →
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

/* ── Open Awareness Session ── */
const OA_PHASES = [
  { name: '安定落座', dur: 120, col: '#7FA58A', prompt: '找一个舒适的坐姿，背部直立但不僵硬。慢慢闭上眼睛，感受身体的重量压在座椅上。深吸一口气，然后缓缓呼出，允许肌肉放松。' },
  { name: '呼吸锚点', dur: 180, col: '#7A9CB5', prompt: '将注意力轻轻落在呼吸上——感受气息从鼻腔进入，胸腔或腹部的起伏，然后呼出。不需要改变呼吸，只是跟随它。当注意力飘走了，温和地，不带评判地，将它带回到呼吸。' },
  { name: '扩展觉知', dur: 240, col: '#A99DC8', prompt: '现在，让觉知从呼吸慢慢扩展：先扩展到整个身体，感受身体的重量；再扩展到周围的声音，让声音像波浪一样来了又去；再扩展到整个空间，你是这个空间里安静的见证者。' },
  { name: '开放监控', dur: 360, col: '#D4A090', prompt: '你的觉知就像一片宽阔的天空——思绪、情绪、感觉，像云朵一样漂过。你不需要跟随它们，只是看着它们来，看着它们去。如果有一个念头出现，你可以轻轻"标记"它的类型，然后放它离去。' },
] as const

type ThoughtTag = '过去' | '未来' | '身体' | '情绪' | '评判' | '其他'

function OpenAwarenessSession({ onBack }: { onBack: () => void }) {
  const [started, setStarted] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [secsLeft, setSecsLeft] = useState<number>(OA_PHASES[0].dur)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const [totalSecs, setTotalSecs] = useState(0)
  const [thoughts, setThoughts] = useState<ThoughtTag[]>([])
  const phaseRef = useRef(0)
  const secsInPhaseRef = useRef(0)

  useEffect(() => {
    if (!started || paused || done) return
    const id = setInterval(() => {
      secsInPhaseRef.current++
      setTotalSecs(s => s + 1)
      const cur = phaseRef.current
      if (secsInPhaseRef.current >= OA_PHASES[cur].dur) {
        secsInPhaseRef.current = 0
        const next = cur + 1
        if (next >= OA_PHASES.length) {
          setDone(true)
        } else {
          phaseRef.current = next
          setPhaseIdx(next)
          setSecsLeft(OA_PHASES[next].dur)
        }
      } else {
        setSecsLeft(OA_PHASES[cur].dur - secsInPhaseRef.current)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [started, paused, done])

  useEffect(() => {
    if (done && totalSecs > 30) {
      fetch('/api/mindful', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'open_awareness', duration: totalSecs, thoughts: thoughts.length }) }).catch(() => {})
    }
  }, [done])

  const totalDur = OA_PHASES.reduce((s, p) => s + p.dur, 0)
  const overallPct = Math.min(100, Math.round((totalSecs / totalDur) * 100))
  const phasePct = Math.round(((OA_PHASES[phaseIdx].dur - secsLeft) / OA_PHASES[phaseIdx].dur) * 100)
  const curPhase = OA_PHASES[phaseIdx]
  const tagCounts = thoughts.reduce((acc, t) => ({ ...acc, [t]: (acc[t] || 0) + 1 }), {} as Record<string, number>)

  if (done) return (
    <div style={{ padding: '80px 44px', maxWidth: 600, margin: '0 auto', textAlign: 'center' }} className="fade-in">
      <div style={{ fontSize: 64, marginBottom: 20 }}>☁️</div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>开放觉察完成</h2>
      <p style={{ color: 'var(--text2)', marginBottom: 24, fontWeight: 300, lineHeight: 1.7 }}>你保持了 {Math.round(totalSecs / 60)} 分钟的开放觉知状态。</p>
      {thoughts.length > 0 && (
        <div className="gc" style={{ padding: 22, marginBottom: 28, textAlign: 'left' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 12 }}>你标记的 {thoughts.length} 个念头</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.entries(tagCounts).map(([tag, count]) => (
              <span key={tag} style={{ padding: '4px 14px', borderRadius: 50, background: 'rgba(160,180,200,0.15)', color: 'var(--text2)', fontSize: 13, fontWeight: 300 }}>
                {tag} × {count}
              </span>
            ))}
          </div>
        </div>
      )}
      <button onClick={onBack} style={{ padding: '14px 40px', borderRadius: 50, background: 'linear-gradient(140deg,#D4A090,#A99DC8)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(212,160,144,0.35)' }}>返回冥想中心</button>
    </div>
  )

  return (
    <div style={{ padding: '36px 44px', maxWidth: 700, margin: '0 auto' }} className="fade-in">
      <button onClick={onBack} style={{ marginBottom: 26, padding: '9px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>
        ← 结束冥想{totalSecs > 0 && ` · ${Math.floor(totalSecs / 60)}分${totalSecs % 60}秒`}
      </button>

      {!started ? (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 60, marginBottom: 22, animation: 'floatY 5s ease-in-out infinite' }}>☁️</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>开放觉察冥想</h2>
          <p style={{ color: 'var(--text2)', marginBottom: 10, fontWeight: 300, lineHeight: 1.7, maxWidth: 420, margin: '0 auto 10px' }}>观察思绪如云朵漂过，培养元认知能力，识别并解离反刍思维模式。</p>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 36, fontWeight: 300 }}>预计时长约 15 分钟 · 元认知理论 · 认知解离（Hayes et al., 2006）</p>
          <button onClick={() => { setStarted(true); setSecsLeft(OA_PHASES[0].dur) }} style={{ padding: '14px 44px', borderRadius: 50, background: 'linear-gradient(140deg,#D4A090,#C8907E)', color: 'white', fontWeight: 600, fontSize: 16, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(212,160,144,0.38)' }}>开始练习</button>
        </div>
      ) : (
        <>
          {/* Phase progress header */}
          <div className="gc" style={{ padding: '14px 20px', marginBottom: 18 }}>
            <div style={{ display: 'flex', gap: 0, marginBottom: 10 }}>
              {OA_PHASES.map((p, i) => (
                <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 10, fontWeight: i === phaseIdx ? 600 : 300, color: i <= phaseIdx ? p.col : 'var(--text3)', marginBottom: 5, transition: 'color 0.5s' }}>{p.name}</div>
                  <div style={{ height: 3, background: i < phaseIdx ? p.col : i === phaseIdx ? `linear-gradient(90deg, ${p.col}, ${p.col}44)` : 'rgba(160,180,200,0.18)', borderRadius: 50, transition: 'background 0.5s' }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>
              <span>整体 {overallPct}%</span>
              <span>还剩 {Math.floor(secsLeft / 60)}:{String(secsLeft % 60).padStart(2, '0')}</span>
            </div>
          </div>

          {/* Current phase card */}
          <div className="gc" style={{ padding: '32px 36px', textAlign: 'center', marginBottom: 18, background: `${curPhase.col}08`, borderColor: `${curPhase.col}28` }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: curPhase.col, letterSpacing: '0.1em', marginBottom: 8, opacity: 0.8 }}>{curPhase.name}</div>
            <div style={{ height: 3, background: 'rgba(160,180,200,0.15)', borderRadius: 50, overflow: 'hidden', maxWidth: 200, margin: '0 auto 24px' }}>
              <div style={{ height: '100%', width: `${phasePct}%`, background: curPhase.col, borderRadius: 50, transition: 'width 1s' }} />
            </div>
            <div style={{ fontSize: 15, color: 'var(--text2)', lineHeight: 1.9, fontWeight: 300, maxWidth: 480, margin: '0 auto 24px', fontStyle: 'italic' }}>
              {curPhase.prompt}
            </div>

            {/* Thought tagging (phase 4 only) */}
            {phaseIdx === 3 && (
              <div style={{ borderTop: '1px solid rgba(160,180,200,0.15)', paddingTop: 20 }}>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10, fontStyle: 'normal' }}>注意到一个念头？点击标记它</div>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }}>
                  {(['过去', '未来', '身体', '情绪', '评判', '其他'] as ThoughtTag[]).map(tag => (
                    <button key={tag} onClick={() => setThoughts(t => [...t, tag])} style={{ padding: '5px 14px', borderRadius: 50, fontSize: 12, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', fontFamily: 'inherit', color: 'var(--text2)', transition: 'all 0.15s' }}>
                      {tag}
                    </button>
                  ))}
                </div>
                {thoughts.length > 0 && (
                  <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>已标记 {thoughts.length} 个念头</div>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <button onClick={() => setPaused(p => !p)} style={{ padding: '10px 26px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--mist)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>
              {paused ? '▶ 继续' : '⏸ 暂停'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Video Section ── */
const VIDEOS = [
  { id: 'forest-rain', title: '雨林晨雨', duration: '20分钟', mood: '放松 · 入睡', emoji: '🌿', col: '#5BAD7A', desc: '沉浸式雨林降雨音景，搭配呼吸引导，帮助深度放松与入睡。', audio: '/audio/forest-rain.mp3' },
  { id: 'ocean-waves', title: '海浪冥想', duration: '30分钟', mood: '深度放松', emoji: '🌊', col: '#5B8FD4', desc: '轻柔海浪声配合正念引导语，释放身体紧张感，进入深度放松。', audio: '/audio/ocean-waves.mp3' },
  { id: 'morning-zen', title: '晨间禅修', duration: '10分钟', mood: '专注 · 清醒', emoji: '☀️', col: '#D4AA3A', desc: '简短晨间冥想，激活专注力网络，为高效的一天做好准备。', audio: '/audio/morning-zen.mp3' },
  { id: 'body-scan', title: '身体扫描引导', duration: '15分钟', mood: '减压 · 觉察', emoji: '🔍', col: '#A99DC8', desc: '全身逐步放松引导音频，深度缓解肌肉紧张，增强内感受能力。', audio: '/audio/body-scan.mp3' },
  { id: 'focus-flow', title: '专注心流', duration: '25分钟', mood: '专注 · 学习', emoji: '🎯', col: '#7A9CB5', desc: '专注引导音频，适合深度学习或工作前使用，帮助进入心流状态。', audio: '/audio/focus-flow.mp3' },
  { id: 'sleep-deep', title: '深睡冥想', duration: '45分钟', mood: '入睡', emoji: '🌙', col: '#9B72CF', desc: 'NSDR（非睡眠深度休息）引导，帮助快速入睡，恢复精力。', audio: '/audio/sleep-deep.mp3' },
]

function AudioPlayer({ video, onBack }: { video: typeof VIDEOS[0]; onBack: () => void }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [vol, setVol] = useState(0.75)

  const toggle = () => {
    const a = audioRef.current; if (!a) return
    if (playing) { a.pause(); setPlaying(false) } else { a.play().catch(() => {}); setPlaying(true) }
  }
  const seek = (v: number) => { const a = audioRef.current; if (!a) return; a.currentTime = v; setCurrent(v) }
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const pct = duration > 0 ? (current / duration) * 100 : 0

  useEffect(() => {
    const a = audioRef.current; if (!a) return
    a.volume = vol
  }, [vol])

  return (
    <div className="fade-in" style={{ maxWidth: 620, margin: '0 auto', padding: '40px 44px' }}>
      <audio ref={audioRef} src={video.audio}
        onTimeUpdate={() => setCurrent(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => { const a = audioRef.current; if (a) { setDuration(a.duration); a.volume = vol } }}
        onEnded={() => { setPlaying(false); setCurrent(0) }} />

      <button onClick={onBack} style={{ marginBottom: 32, padding: '9px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 返回</button>

      {/* Album card */}
      <div className="gc" style={{ textAlign: 'center', padding: '44px 36px', marginBottom: 20 }}>
        <div style={{ width: 110, height: 110, borderRadius: '50%', background: `radial-gradient(circle, ${video.col}22, ${video.col}08)`, border: `2px solid ${video.col}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, margin: '0 auto 20px', animation: playing ? 'none' : 'floatY 4s ease-in-out infinite', boxShadow: playing ? `0 0 40px ${video.col}30` : 'none', transition: 'box-shadow 0.5s' }}>{video.emoji}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{video.title}</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginBottom: 4 }}>{video.desc}</div>
        <span style={{ padding: '4px 14px', borderRadius: 50, background: `${video.col}15`, color: video.col, fontSize: 12, fontWeight: 500 }}>{video.mood}</span>
      </div>

      {/* Controls */}
      <div className="gc" style={{ padding: '24px 28px' }}>
        {/* Progress */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ position: 'relative', height: 6, background: 'rgba(160,180,200,0.2)', borderRadius: 50, cursor: 'pointer', marginBottom: 8 }}
            onClick={e => { const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect(); seek(((e.clientX - rect.left) / rect.width) * duration) }}>
            <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${video.col}, ${video.col}aa)`, borderRadius: 50, transition: 'width 0.4s linear' }} />
            <div style={{ position: 'absolute', top: '50%', left: `${pct}%`, transform: 'translate(-50%,-50%)', width: 14, height: 14, borderRadius: '50%', background: video.col, boxShadow: `0 2px 8px ${video.col}60` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>
            <span>{fmt(current)}</span>
            <span>{duration > 0 ? fmt(duration) : video.duration}</span>
          </div>
        </div>

        {/* Play button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 18 }}>
          <button onClick={() => seek(Math.max(0, current - 15))} style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(160,180,200,0.12)', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⟨⟨</button>
          <button onClick={toggle} style={{ width: 62, height: 62, borderRadius: '50%', background: `linear-gradient(140deg, ${video.col}, ${video.col}bb)`, border: 'none', cursor: 'pointer', fontSize: 24, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 6px 22px ${video.col}50`, transition: 'all 0.2s' }}>
            {playing ? '⏸' : '▶'}
          </button>
          <button onClick={() => seek(Math.min(duration, current + 15))} style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(160,180,200,0.12)', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⟩⟩</button>
        </div>

        {/* Volume */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 16 }}>{vol === 0 ? '🔇' : vol < 0.5 ? '🔉' : '🔊'}</span>
          <input type="range" min={0} max={1} step={0.05} value={vol} onChange={e => setVol(Number(e.target.value))}
            style={{ flex: 1, accentColor: video.col, cursor: 'pointer' }} />
          <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, minWidth: 30, textAlign: 'right' }}>{Math.round(vol * 100)}%</span>
        </div>
      </div>
    </div>
  )
}

function VideoSection() {
  const [playing, setPlaying] = useState<typeof VIDEOS[0] | null>(null)
  const [filter, setFilter] = useState<'all' | '放松' | '专注' | '入睡'>('all')
  const filtered = filter === 'all' ? VIDEOS : VIDEOS.filter(v => v.mood.includes(filter))

  if (playing) return <AudioPlayer video={playing} onBack={() => setPlaying(null)} />

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {(['all', '放松', '专注', '入睡'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '7px 18px', borderRadius: 50, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: filter === f ? 600 : 400, background: filter === f ? 'linear-gradient(140deg,#7FA58A,#8FBAA0)' : 'rgba(255,255,255,0.65)', color: filter === f ? 'white' : 'var(--text2)', backdropFilter: 'blur(10px)', transition: 'all 0.2s' }}>
            {f === 'all' ? '全部' : f}
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
        {filtered.map(v => (
          <div key={v.id} className="gc" style={{ cursor: 'pointer', transition: 'all 0.22s', padding: 22 }} onClick={() => setPlaying(v)}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(120,150,200,0.18)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: 16, background: `${v.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{v.emoji}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>{v.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>{v.duration}</div>
              </div>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: `${v.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, color: v.col }}>▶</div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.6, marginBottom: 10 }}>{v.desc}</div>
            <span style={{ padding: '3px 12px', borderRadius: 50, background: `${v.col}15`, color: v.col, fontSize: 11, fontWeight: 500 }}>{v.mood}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Main Page ── */
export default function MindfulPage() {
  const [view, setView] = useState<'home' | 'breath' | 'scan' | 'open' | 'video'>('home')

  if (view === 'breath') return <BreathSession onBack={() => setView('home')} />
  if (view === 'scan') return <BodyScanSession onBack={() => setView('home')} />
  if (view === 'open') return <OpenAwarenessSession onBack={() => setView('home')} />

  if (view === 'video') return (
    <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
        <button onClick={() => setView('home')} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 返回</button>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>冥想跟练视频</div>
          <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4, fontWeight: 300 }}>选择适合当下状态的视频，沉浸跟练</div>
        </div>
      </div>
      <VideoSection />
    </div>
  )

  const selfSessions = [
    { id: 'breath', ico: '💨', title: '呼吸觉察', time: '5分钟', col: '#7A9CB5', theory: '正念认知疗法 MBCT', desc: '跟随呼吸球节奏，记录走神次数，AI生成专注力分析报告。', view: 'breath' as const },
    { id: 'scan', ico: '🔍', title: '身体扫描', time: '10分钟', col: '#A99DC8', theory: '内感受理论 · MBSR', desc: '逐步扫描全身14个区域，增强内感受能力，释放深层紧张。', view: 'scan' as const },
    { id: 'open', ico: '☁️', title: '开放觉察', time: '15分钟', col: '#D4A090', theory: '元认知理论 · 认知解离', desc: '观察思绪如云朵漂过，识别反刍思维，培养元觉知能力。', view: 'open' as const },
  ]

  return (
    <div style={{ padding: '40px 44px', maxWidth: 980, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>正念冥想训练</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6, fontWeight: 300 }}>神经可塑性证据：8周训练使前额叶皮层增厚2-3%（Tang et al., 2012）</div>
      </div>

      {/* Two core sections side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 22 }}>

        {/* Left: Self-Practice */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <div style={{ fontSize: 18 }}>🧘</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>自主练习</div>
            <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>3 种引导冥想</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {selfSessions.map(s => (
              <div key={s.id} className="gc" style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', transition: 'all 0.22s', padding: '18px 22px' }}
                onClick={() => setView(s.view)}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                <div style={{ width: 50, height: 50, borderRadius: 17, background: `${s.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{s.ico}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 3 }}>{s.title} <span style={{ fontWeight: 300, fontSize: 12, color: 'var(--text3)' }}>· {s.time}</span></div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.5 }}>{s.desc}</div>
                  <div style={{ fontSize: 11, color: s.col, fontWeight: 500, marginTop: 4 }}>📚 {s.theory}</div>
                </div>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${s.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: s.col, fontSize: 14 }}>▶</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Video Follow-along */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <div style={{ fontSize: 18 }}>🎬</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>视频跟练</div>
            <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>6 个精选视频</span>
          </div>
          <div className="gc" style={{ padding: 20, cursor: 'pointer', transition: 'all 0.22s', height: 'calc(100% - 38px)', display: 'flex', flexDirection: 'column' }}
            onClick={() => setView('video')}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14, flex: 1 }}>
              {VIDEOS.slice(0, 4).map(v => (
                <div key={v.id} style={{ borderRadius: 14, background: `${v.col}10`, border: `1px solid ${v.col}20`, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{v.emoji}</span>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)' }}>{v.title}</div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>{v.duration}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>雨林晨雨、海浪冥想、晨间禅修…</div>
                <div style={{ fontSize: 11, color: 'var(--haze)', fontWeight: 400, marginTop: 2 }}>🎯 按状态筛选：放松 / 专注 / 入睡</div>
              </div>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(122,156,181,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>▶</div>
            </div>
          </div>
        </div>
      </div>

      {/* Science card */}
      <div className="gc" style={{ background: 'rgba(127,165,138,0.1)', borderColor: 'rgba(127,165,138,0.22)' }}>
        <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>🧬 神经科学依据</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.85, fontWeight: 300 }}>Tang et al. (2012) 研究表明：<span style={{ color: 'var(--sage)', fontWeight: 500 }}>8周正念训练</span>可使前扣带回和脑岛血流量显著增加，前额叶皮层增厚2-3%。持续练习会带来可测量的大脑物理变化，从而提升注意力调节能力。</div>
      </div>
    </div>
  )
}
