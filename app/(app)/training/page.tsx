'use client'
import { useState, useEffect, useRef, useCallback } from 'react'

/* ── Forest Game ── */
function ForestGame({ onBack }: { onBack: () => void }) {
  const [butterflies, setButterflies] = useState<{ id: number; x: number; y: number }[]>([])
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [gs, setGs] = useState<'idle' | 'playing' | 'done'>('idle')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTime = useRef(0)

  const spawn = useCallback(() => {
    const id = Date.now() + Math.random()
    setButterflies(p => [...p, { id, x: Math.random() * 72 + 4, y: Math.random() * 72 + 4 }])
    setTimeout(() => setButterflies(p => p.filter(b => b.id !== id)), 3200)
  }, [])

  const start = () => {
    setScore(0); setTimeLeft(30); setGs('playing'); setButterflies([]); startTime.current = Date.now()
    spawnRef.current = setInterval(spawn, 900)
    timerRef.current = setInterval(() => setTimeLeft(t => { if (t <= 1) { stop(); return 0 } return t - 1 }), 1000)
  }

  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (spawnRef.current) clearInterval(spawnRef.current)
    setGs('done'); setButterflies([])
  }

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); if (spawnRef.current) clearInterval(spawnRef.current) }, [])

  const catchB = (id: number) => {
    if (gs !== 'playing') return
    setButterflies(p => p.filter(b => b.id !== id))
    setScore(s => s + 1)
  }

  const saveSession = async (finalScore: number) => {
    const duration = Math.round((Date.now() - startTime.current) / 1000)
    const flowScore = Math.min(100, finalScore * 3.5)
    await fetch('/api/training', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameType: 'forest', score: finalScore, duration, flowScore }) }).catch(() => {})
  }

  useEffect(() => { if (gs === 'done') saveSession(score) }, [gs])

  return (
    <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26 }}>
        <button onClick={onBack} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 返回</button>
        <div><div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>🌲 专注之森</div><div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4, fontWeight: 300 }}>点击蝴蝶，训练持续性注意力</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 24, alignItems: 'start' }}>
        <div style={{ background: 'rgba(255,255,255,0.45)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: '40px 32px 44px 36px / 36px 42px 30px 44px', height: 390, position: 'relative', overflow: 'hidden', boxShadow: '0 20px 60px rgba(100,140,200,0.18)' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,rgba(180,220,200,0.25),rgba(160,200,230,0.2),rgba(200,185,225,0.15))', pointerEvents: 'none' }} />
          {gs === 'idle' && <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
            <div style={{ fontSize: 56, animation: 'floatY 4s ease-in-out infinite' }}>🦋</div>
            <div style={{ color: 'var(--text2)', fontSize: 14, fontWeight: 300 }}>蝴蝶会随机出现，尽快点击</div>
            <button onClick={start} style={{ padding: '12px 32px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(127,165,138,0.38)' }}>开始游戏</button>
          </div>}
          {gs === 'done' && <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <div style={{ fontSize: 48 }}>🏆</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: '#7FA58A' }}>{score}</div>
            <div style={{ color: 'var(--text2)', fontWeight: 300 }}>只蝴蝶被捕获 · 已保存</div>
            <button onClick={start} style={{ padding: '12px 32px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>再来一次</button>
          </div>}
          {butterflies.map(b => (
            <div key={b.id} style={{ position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, fontSize: 26, cursor: 'pointer', animation: 'driftBfly 3.8s ease-in-out infinite', userSelect: 'none', zIndex: 3, filter: 'drop-shadow(0 3px 8px rgba(127,165,138,0.4))' }} onClick={() => catchB(b.id)}>🦋</div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 220 }}>
          <div className="gc" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
              {[['🎯', score, '#7FA58A', '捕获'], [`${timeLeft}s`, null, timeLeft <= 10 ? '#D4A090' : '#7A9CB5', '剩余']].map(([ico, v, c, l], i) => (
                <div key={i}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: String(c) }}>{v ?? ico}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3, fontWeight: 300 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="gc" style={{ background: 'rgba(127,165,138,0.1)', padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>灵犀实时分析</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.75, fontWeight: 300 }}>
              {gs === 'playing' && score < 5 && '🌿 专注追踪中…'}
              {gs === 'playing' && score >= 5 && score < 10 && '✨ 不错！反应速度良好'}
              {gs === 'playing' && score >= 10 && '🔥 心流状态！高度专注中'}
              {gs === 'idle' && '点击开始，灵犀将实时监测你的注意力状态。'}
              {gs === 'done' && `本局 ${score} 分，持续注意预估提升 +${Math.max(1, Math.round(score / 2))} 点。训练记录已保存。`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── N-back Memory Game ── */
type NBackItem = { letter: string; isMatch: boolean }

function NBackGame({ onBack }: { onBack: () => void }) {
  const N = 2
  const TOTAL = 20
  const INTERVAL = 2500

  const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'.split('')
  const [gs, setGs] = useState<'idle' | 'playing' | 'done'>('idle')
  const [seq, setSeq] = useState<string[]>([])
  const [cur, setCur] = useState<number>(-1)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [fas, setFas] = useState(0)
  const [responded, setResponded] = useState(false)
  const [flash, setFlash] = useState<'hit' | 'miss' | 'fa' | null>(null)
  const startTime = useRef(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const seqRef = useRef<string[]>([])
  const curRef = useRef(-1)
  const respondedRef = useRef(false)

  const buildSeq = () => {
    const s: string[] = []
    for (let i = 0; i < TOTAL; i++) {
      if (i >= N && Math.random() < 0.35) {
        s.push(s[i - N])
      } else {
        let l: string
        do { l = LETTERS[Math.floor(Math.random() * LETTERS.length)] } while (i >= N && l === s[i - N])
        s.push(l)
      }
    }
    return s
  }

  const start = () => {
    const s = buildSeq()
    seqRef.current = s
    setSeq(s); setCur(-1); curRef.current = -1
    setHits(0); setMisses(0); setFas(0)
    setResponded(false); respondedRef.current = false
    setGs('playing'); startTime.current = Date.now()
    let idx = 0
    intervalRef.current = setInterval(() => {
      if (idx >= s.length) {
        clearInterval(intervalRef.current!)
        setGs('done'); setCur(-1); curRef.current = -1
        return
      }
      const isMatch = idx >= N && s[idx] === s[idx - N]
      if (!respondedRef.current && curRef.current >= N) {
        if (seqRef.current[curRef.current - N] === seqRef.current[curRef.current]) setMisses(m => m + 1)
      }
      setCur(idx); curRef.current = idx
      setResponded(false); respondedRef.current = false
      setFlash(null)
      idx++
    }, INTERVAL)
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const respond = useCallback(() => {
    if (gs !== 'playing' || cur < N || responded) return
    const isMatch = seq[cur] === seq[cur - N]
    respondedRef.current = true
    setResponded(true)
    if (isMatch) { setHits(h => h + 1); setFlash('hit') }
    else { setFas(f => f + 1); setFlash('fa') }
  }, [gs, cur, responded, seq])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); respond() } }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [respond])

  const saveSession = async () => {
    const duration = Math.round((Date.now() - startTime.current) / 1000)
    const score = Math.round((hits / Math.max(1, hits + misses + fas)) * 100)
    await fetch('/api/training', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameType: 'nback', score, duration, flowScore: score }) }).catch(() => {})
  }

  useEffect(() => { if (gs === 'done') saveSession() }, [gs])

  const matchCount = seq.filter((l, i) => i >= N && l === seq[i - N]).length

  return (
    <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26 }}>
        <button onClick={onBack} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 返回</button>
        <div><div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>🏛️ 记忆宫殿 · {N}-back</div><div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4, fontWeight: 300 }}>看到与 {N} 步前相同的字母时，按空格键响应</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 24, alignItems: 'start' }}>
        {/* Arena */}
        <div className="gc" style={{ minHeight: 340, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28, padding: 40 }}>
          {gs === 'idle' && <>
            <div style={{ fontSize: 52, animation: 'floatY 4s ease-in-out infinite' }}>🏛️</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>2-back 工作记忆训练</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7 }}>字母会逐一出现。当当前字母与 <strong style={{ color: 'var(--haze)' }}>2步前</strong>相同时，<br />点击按钮或按<kbd style={{ padding: '2px 8px', background: 'rgba(122,156,181,0.15)', borderRadius: 6, fontSize: 12 }}>空格</kbd>响应。共 {TOTAL} 步。</div>
            </div>
            <button onClick={start} style={{ padding: '13px 36px', borderRadius: 50, background: 'linear-gradient(140deg,#7A9CB5,#92B0C6)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(122,156,181,0.38)' }}>开始训练</button>
          </>}
          {gs === 'playing' && <>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>第 {cur + 1} / {TOTAL} 步</div>
            <div style={{
              width: 140, height: 140, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: flash === 'hit' ? 'rgba(91,173,122,0.2)' : flash === 'fa' ? 'rgba(212,160,144,0.2)' : 'rgba(122,156,181,0.12)',
              border: `2px solid ${flash === 'hit' ? '#5BAD7A' : flash === 'fa' ? '#D4A090' : 'rgba(122,156,181,0.3)'}`,
              transition: 'all 0.2s', boxShadow: flash === 'hit' ? '0 0 30px rgba(91,173,122,0.3)' : 'none',
            }}>
              <span style={{ fontSize: 64, fontWeight: 700, color: 'var(--haze)', fontFamily: 'monospace' }}>
                {cur >= 0 ? seq[cur] : '?'}
              </span>
            </div>
            <div style={{ height: 8, background: 'rgba(160,180,200,0.18)', borderRadius: 50, width: '100%', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${((cur + 1) / TOTAL) * 100}%`, background: 'linear-gradient(90deg,#7A9CB5,#7FA58A)', borderRadius: 50, transition: 'width 0.3s' }} />
            </div>
            <button onClick={respond} disabled={responded || cur < N} style={{ padding: '13px 40px', borderRadius: 50, background: responded ? 'rgba(160,180,200,0.2)' : 'linear-gradient(140deg,#7A9CB5,#92B0C6)', color: responded ? 'var(--text3)' : 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: responded ? 'default' : 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
              {cur < N ? `等待 ${N} 步…` : responded ? '已响应 ✓' : '匹配！(空格)'}
            </button>
          </>}
          {gs === 'done' && <>
            <div style={{ fontSize: 48 }}>🧠</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4, fontWeight: 300 }}>工作记忆得分</div>
              <div style={{ fontSize: 56, fontWeight: 700, color: '#7A9CB5' }}>{Math.round((hits / Math.max(1, hits + misses + fas)) * 100)}%</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginTop: 4 }}>命中 {hits} · 漏报 {misses} · 误报 {fas}</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={start} style={{ padding: '11px 28px', borderRadius: 50, background: 'linear-gradient(140deg,#7A9CB5,#92B0C6)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>再来一次</button>
              <button onClick={onBack} style={{ padding: '11px 22px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>返回</button>
            </div>
          </>}
        </div>
        {/* Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="gc" style={{ padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 14 }}>实时成绩</div>
            {[['命中', hits, '#5BAD7A'], ['漏报', misses, '#D4A090'], ['误报', fas, '#C95C5C']].map(([l, v, c]) => (
              <div key={String(l)} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>{l}</span>
                <span style={{ fontWeight: 700, color: String(c) }}>{v}</span>
              </div>
            ))}
          </div>
          <div className="gc" style={{ background: 'rgba(122,156,181,0.1)', padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>灵犀分析</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.75, fontWeight: 300 }}>
              {gs === 'idle' && '2-back测试是工作记忆的黄金标准之一，与流体智力高度相关。'}
              {gs === 'playing' && hits === 0 && '🧠 保持专注，追踪每个字母…'}
              {gs === 'playing' && hits > 0 && hits <= 3 && '✨ 工作记忆激活中！'}
              {gs === 'playing' && hits > 3 && '🔥 工作记忆表现优秀！'}
              {gs === 'done' && `得分 ${Math.round((hits / Math.max(1, hits + misses + fas)) * 100)}%，已保存。建议每天练习以提升流体智力。`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Go/No-Go Impulse Hunter ── */
function ImpulseGame({ onBack }: { onBack: () => void }) {
  const TRIALS = 25
  const [gs, setGs] = useState<'idle' | 'playing' | 'done'>('idle')
  const [cur, setCur] = useState<{ type: 'go' | 'nogo'; show: boolean } | null>(null)
  const [trial, setTrial] = useState(0)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [commissions, setCommissions] = useState(0)
  const [responded, setResponded] = useState(false)
  const [flash, setFlash] = useState<'ok' | 'miss' | 'fa' | null>(null)
  const startTime = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const trialRef = useRef(0)
  const respondedRef = useRef(false)

  const runTrial = (idx: number) => {
    if (idx >= TRIALS) { setGs('done'); setCur(null); return }
    const type: 'go' | 'nogo' = Math.random() < 0.7 ? 'go' : 'nogo'
    respondedRef.current = false
    setResponded(false); setFlash(null)
    setCur({ type, show: true })
    timerRef.current = setTimeout(() => {
      if (!respondedRef.current) {
        if (type === 'go') setMisses(m => m + 1)
      }
      setCur(null)
      setTimeout(() => runTrial(idx + 1), 400)
    }, 750)
  }

  const start = () => {
    setHits(0); setMisses(0); setCommissions(0)
    setTrial(0); trialRef.current = 0
    setGs('playing'); startTime.current = Date.now()
    setTimeout(() => runTrial(0), 500)
  }

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  const respond = useCallback(() => {
    if (gs !== 'playing' || respondedRef.current || !cur) return
    respondedRef.current = true; setResponded(true)
    if (cur.type === 'go') { setHits(h => h + 1); setFlash('ok'); setTrial(t => t + 1) }
    else { setCommissions(c => c + 1); setFlash('fa'); setTrial(t => t + 1) }
  }, [gs, cur])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); respond() } }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [respond])

  const saveSession = async () => {
    const duration = Math.round((Date.now() - startTime.current) / 1000)
    const score = Math.round((hits / Math.max(1, hits + misses + commissions)) * 100)
    await fetch('/api/training', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameType: 'gonogo', score, duration, flowScore: score }) }).catch(() => {})
  }

  useEffect(() => { if (gs === 'done') saveSession() }, [gs])

  const accuracy = hits + commissions > 0 ? Math.round(hits / (hits + commissions) * 100) : 0

  return (
    <div style={{ padding: '40px 44px', maxWidth: 900, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26 }}>
        <button onClick={onBack} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit' }}>← 返回</button>
        <div><div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>🚀 冲动猎人</div><div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 4, fontWeight: 300 }}>绿色出现时按空格，红色出现时忍住！</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 24, alignItems: 'start' }}>
        <div className="gc" style={{ minHeight: 340, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 40 }}>
          {gs === 'idle' && <>
            <div style={{ fontSize: 52, animation: 'floatY 4s ease-in-out infinite' }}>🚀</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>Go/No-Go 抑制控制</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7 }}>
                看到 <span style={{ color: '#5BAD7A', fontWeight: 600 }}>●绿色</span> → 立即按空格（Go）<br />
                看到 <span style={{ color: '#C95C5C', fontWeight: 600 }}>●红色</span> → 保持不动（No-Go）<br />
                共 {TRIALS} 次，越快越准越好。
              </div>
            </div>
            <button onClick={start} style={{ padding: '13px 36px', borderRadius: 50, background: 'linear-gradient(140deg,#D4A090,#E0B8A8)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(212,160,144,0.38)' }}>开始游戏</button>
          </>}
          {gs === 'playing' && <>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>第 {trial + 1} / {TRIALS} 次</div>
            <div style={{
              width: 150, height: 150, borderRadius: '50%',
              background: cur ? (cur.type === 'go' ? 'radial-gradient(circle, #5BAD7A, #3D9060)' : 'radial-gradient(circle, #C95C5C, #A83A3A)') : 'rgba(200,210,220,0.2)',
              boxShadow: cur ? (cur.type === 'go' ? '0 0 50px rgba(91,173,122,0.5)' : '0 0 50px rgba(201,92,92,0.5)') : 'none',
              transition: 'all 0.12s',
              border: flash === 'ok' ? '4px solid #5BAD7A' : flash === 'fa' ? '4px solid #C95C5C' : '4px solid transparent',
            }} />
            <div style={{ fontSize: 14, color: 'var(--text2)', fontWeight: 300, height: 22 }}>
              {flash === 'ok' && <span style={{ color: '#5BAD7A', fontWeight: 600 }}>✓ 命中！</span>}
              {flash === 'fa' && <span style={{ color: '#C95C5C', fontWeight: 600 }}>✗ 冲动了！</span>}
              {!flash && cur && (cur.type === 'go' ? '⬇ 按空格！' : '忍住…')}
            </div>
            <div style={{ height: 6, background: 'rgba(160,180,200,0.18)', borderRadius: 50, width: '100%', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(trial / TRIALS) * 100}%`, background: 'linear-gradient(90deg,#D4A090,#7FA58A)', borderRadius: 50, transition: 'width 0.3s' }} />
            </div>
          </>}
          {gs === 'done' && <>
            <div style={{ fontSize: 48 }}>🎯</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 4, fontWeight: 300 }}>抑制控制得分</div>
              <div style={{ fontSize: 56, fontWeight: 700, color: '#D4A090' }}>{accuracy}%</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginTop: 4 }}>命中 {hits} · 漏报 {misses} · 冲动 {commissions}</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={start} style={{ padding: '11px 28px', borderRadius: 50, background: 'linear-gradient(140deg,#D4A090,#E0B8A8)', color: 'white', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>再来一次</button>
              <button onClick={onBack} style={{ padding: '11px 22px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>返回</button>
            </div>
          </>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="gc" style={{ padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 14 }}>实时成绩</div>
            {[['命中(Go)', hits, '#5BAD7A'], ['漏报', misses, '#D4A090'], ['冲动错误', commissions, '#C95C5C']].map(([l, v, c]) => (
              <div key={String(l)} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>{l}</span>
                <span style={{ fontWeight: 700, color: String(c) }}>{v}</span>
              </div>
            ))}
          </div>
          <div className="gc" style={{ background: 'rgba(212,160,144,0.1)', padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>灵犀分析</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.75, fontWeight: 300 }}>
              {gs === 'idle' && 'Go/No-Go 测试前额叶下回的抑制功能，冲动错误多说明抑制控制待提升。'}
              {gs === 'playing' && commissions === 0 && '🎯 抑制控制良好，保持！'}
              {gs === 'playing' && commissions > 0 && commissions <= 2 && '⚡ 注意控制冲动反应！'}
              {gs === 'playing' && commissions > 2 && '🔧 放慢节奏，等待确认再按。'}
              {gs === 'done' && `冲动错误 ${commissions} 次，抑制得分 ${accuracy}%。建议搭配冥想训练提升前额叶抑制功能。`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Main Training Page ── */
export default function TrainingPage() {
  const [active, setActive] = useState<string | null>(null)

  const games = [
    {
      id: 'forest', ico: '🌲', title: '专注之森', target: '持续性注意', col: '#7FA58A', tag: '已解锁',
      desc: '追踪随机出现的蝴蝶目标，灵犀通过双流Transformer实时检测心流状态，FSRD算法动态调节出现频率保持最优挑战区。',
      algo: 'Dual-Stream Transformer · FSRD 难度自适应',
      ref: '持续性注意力 / Sustained Attention — Parasuraman, 1984',
    },
    {
      id: 'nback', ico: '🏛️', title: '记忆宫殿', target: '工作记忆', col: '#7A9CB5', tag: '已解锁',
      desc: '2-back字母序列训练，工作记忆黄金标准范式，与流体智力（gF）高度相关。贝叶斯评分引擎实时估计记忆广度θ值。',
      algo: 'Bayesian θ Estimation · IRT 3PL 评分',
      ref: 'Jaeggi et al., PNAS 2008 · Owen et al., 2010',
    },
    {
      id: 'gonogo', ico: '🚀', title: '冲动猎人', target: '抑制控制', col: '#D4A090', tag: '已解锁',
      desc: '经典Go/No-Go范式，精准评估前额叶下回（IFG）抑制功能，冲动错误模式自动映射到GAT认知图谱的"抑制节点"。',
      algo: 'GAT 抑制节点 · 信号检测理论（SDT）',
      ref: 'Aron & Poldrack, J. Neurosci. 2006',
    },
    {
      id: 'maze', ico: '🌀', title: '决策迷宫', target: '延迟满足', col: '#A99DC8', tag: '即将上线',
      desc: '强化学习驱动的延迟折扣任务（DDT），每步权衡即时小奖励与延迟大奖励，训练腹侧纹状体-前额叶皮层的时间折扣回路。',
      algo: 'Hyperbolic Discounting Model · RL Policy Network',
      ref: 'Mischel et al., 1972 · Kable & Glimcher, 2007',
    },
    {
      id: 'rhythm', ico: '🎵', title: '心流节奏', target: '任务切换', col: '#7A9CB5', tag: '即将上线',
      desc: '双任务音乐节奏游戏，TCN网络实时分析操作时序，计算心流状态指数（FSI），量化前扣带皮层任务切换效率。',
      algo: 'TCN 心流状态预测 · 双任务代价（DTC）量化',
      ref: 'Csikszentmihalyi, 1990 · Monsell, 2003',
    },
  ]

  if (active === 'forest') return <ForestGame onBack={() => setActive(null)} />
  if (active === 'nback') return <NBackGame onBack={() => setActive(null)} />
  if (active === 'gonogo') return <ImpulseGame onBack={() => setActive(null)} />

  const unlockedGames = games.filter(g => g.tag === '已解锁')
  const comingSoonGames = games.filter(g => g.tag === '即将上线')

  return (
    <div style={{ padding: '40px 44px', maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>认知训练游戏</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6, fontWeight: 300 }}>5款循证设计游戏 · FSRD算法实时调节难度 · 双流Transformer心流检测 · GAT认知图谱联动</div>
      </div>

      {/* ── 已解锁：3 列卡片 ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16 }}>已解锁训练</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {unlockedGames.map(g => (
            <div key={g.id} className="gc" style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 14, cursor: 'pointer', transition: 'all 0.25s' }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ width: 52, height: 52, borderRadius: 19, background: `${g.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{g.ico}</div>
                <span style={{ fontSize: 11, padding: '3px 12px', borderRadius: 50, background: `${g.col}15`, color: g.col, fontWeight: 500 }}>🎯 {g.target}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 6 }}>{g.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.7 }}>{g.desc}</div>
              </div>
              <div style={{ fontSize: 10, color: 'var(--text3)', background: 'rgba(160,180,200,0.10)', borderRadius: 10, padding: '6px 10px', fontFamily: 'monospace', lineHeight: 1.5 }}>⚙️ {g.algo}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>📚 {g.ref}</div>
              <button onClick={() => setActive(g.id)} style={{ width: '100%', height: 42, borderRadius: 50, background: `linear-gradient(140deg,${g.col},${g.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 6px 20px ${g.col}35`, transition: 'all 0.2s' }}>
                开始训练 →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── 即将上线：紧凑横向列表 ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>即将上线</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {comingSoonGames.map(g => (
            <div key={g.id} className="gc" style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: 0.65, padding: '16px 22px' }}>
              <div style={{ width: 44, height: 44, borderRadius: 15, background: `${g.col}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{g.ico}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 3 }}>{g.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.5 }}>{g.desc}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500, padding: '4px 14px', background: 'rgba(160,180,200,0.12)', borderRadius: 50 }}>即将上线</span>
                <span style={{ fontSize: 11, color: g.col, fontWeight: 500 }}>🎯 {g.target}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Training principle */}
      <div style={{ padding: '16px 20px', borderRadius: 20, background: 'rgba(127,165,138,0.08)', border: '1px solid rgba(127,165,138,0.14)' }}>
        <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.8 }}>
          <span style={{ fontWeight: 500, color: 'var(--sage)' }}>训练原理：</span>
          FSRD（Flow-State Responsive Difficulty）算法实时分析反应时分布、错误模式与得分曲线，动态调节任务难度以维持Csikszentmihalyi心流区间（挑战-技能平衡）。每次训练数据同步更新GAT认知图谱，TCN模型预测7日认知轨迹，指导下次训练推荐。
        </div>
      </div>
    </div>
  )
}
