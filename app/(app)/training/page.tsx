'use client'
import { useState, useEffect, useRef, useCallback } from 'react'

type Difficulty = 'basic' | 'advanced' | 'elite'

const DIFF_META = {
  basic:    { label: '基础', col: '#7FA58A', sub: '舒缓节奏，掌握基础' },
  advanced: { label: '进阶', col: '#7A9CB5', sub: '提升挑战，感受心流' },
  elite:    { label: '竞技', col: '#A99DC8', sub: '极限挑战，突破自我' },
}

const GAME_INFO: Record<string, { ico: string; name: string; target: string; howto: string[]; science: string; tip: string }> = {
  forest:  { ico: '🌲', name: '专注之森', target: '持续性注意力', howto: ['蝴蝶会在场地各处随机出现', '尽快点击蝴蝶，不要让它消失', '保持全局视野，随时待命'], science: 'Sustained Attention 范式（Parasuraman, 1984），强化前额叶-顶叶注意网络', tip: '放松眼睛，用全局视野感知整个区域——不要只盯着一处' },
  nback:   { ico: '🏛️', name: '记忆宫殿', target: '工作记忆', howto: ['字母逐一出现，在脑中维持最近 N 个', '当前字母与 N 步前相同时，按空格或点击按钮', '基础=1-back，进阶=2-back，竞技=3-back'], science: 'N-back 训练可提升流体智力 gF（Jaeggi et al., PNAS 2008），效应量 d=0.40', tip: '在脑中轻声默读字母，如"B-C-B…"，形成内心独白来维持序列' },
  gonogo:  { ico: '🚀', name: '冲动猎人', target: '抑制控制', howto: ['出现绿色圆→立即按空格（Go）', '出现红色圆→保持不动（No-Go）', '既要快，也要准——冲动错误比漏报扣分更多'], science: 'Go/No-Go 范式测量前额叶下回抑制功能（Aron & Poldrack, 2006）', tip: '先看清颜色再行动，不要因期待绿色就提前按下' },
  stroop:  { ico: '🎨', name: '斯特鲁普颜色干扰', target: '选择性注意 · 认知控制', howto: ['屏幕显示一个颜色词，墨水颜色可能与词义不同', '忽略文字内容，根据墨水颜色按下对应键盘键', '红→R，绿→G，蓝→B，黄→Y，紫→P', '也可以点击下方颜色按钮作答'], science: 'Stroop 效应（1935）：阅读自动化与颜色判断冲突，反映前额叶执行控制水平', tip: '把注意力完全锁定在颜色上，把文字当装饰品忽略——这需要练习' },
  schulte: { ico: '🔢', name: '舒尔特方格', target: '注意广度 · 视觉搜索', howto: ['方格内随机排列数字', '按从 1 开始的顺序依次点击，不能跳过', '完成全部数字所用时间越短越好'], science: '注意广度训练经典范式（Schulte, 1920s），扩大注意范围、提升视觉搜索速度', tip: '眼睛放在方格中心，用余光搜索下一个数字——不要用手指逐格扫描' },
}

const FOREST_CFG  = { basic: { time: 30, spawn: 900, life: 3200 }, advanced: { time: 45, spawn: 600, life: 2000 }, elite: { time: 60, spawn: 380, life: 1300 } }
const NBACK_CFG   = { basic: { n: 1, total: 15, interval: 3000 }, advanced: { n: 2, total: 20, interval: 2500 }, elite: { n: 3, total: 25, interval: 2000 } }
const GONOGO_CFG  = { basic: { trials: 20, displayMs: 800, goRate: 0.70 }, advanced: { trials: 25, displayMs: 500, goRate: 0.65 }, elite: { trials: 30, displayMs: 320, goRate: 0.60 } }
const STROOP_CFG  = { basic: { total: 15, colors: 3, responseMs: 3000, incongruent: 0.45 }, advanced: { total: 20, colors: 4, responseMs: 2000, incongruent: 0.65 }, elite: { total: 25, colors: 5, responseMs: 1400, incongruent: 0.80 } }
const SCHULTE_CFG = { basic: { size: 3 }, advanced: { size: 4 }, elite: { size: 5 } }

const STROOP_COLORS = [
  { word: '红', color: '#E05252', name: '红', key: 'r' },
  { word: '绿', color: '#5BAD7A', name: '绿', key: 'g' },
  { word: '蓝', color: '#5A8EC4', name: '蓝', key: 'b' },
  { word: '黄', color: '#D4A535', name: '黄', key: 'y' },
  { word: '紫', color: '#9B72CF', name: '紫', key: 'p' },
]

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'.split('')

async function saveSession(gameType: string, score: number, duration: number, flowScore?: number) {
  await fetch('/api/training', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameType, score, duration, flowScore: flowScore ?? score }) }).catch(() => {})
}

// ── Shared UI ──────────────────────────────────────────────────────

function BackBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} style={{ padding: '9px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', color: 'var(--sage)', fontWeight: 500, fontSize: 13, fontFamily: 'inherit', flexShrink: 0 }}>← 返回</button>
}

function TimerRing({ left, total }: { left: number; total: number }) {
  const r = 26, c = 2 * Math.PI * r, frac = Math.max(0, left / total)
  const col = frac > 0.5 ? '#7FA58A' : frac > 0.25 ? '#D4A090' : '#C95C5C'
  return (
    <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
      <svg width={64} height={64} style={{ transform: 'rotate(-90deg)', position: 'absolute', inset: 0 }}>
        <circle cx={32} cy={32} r={r} fill="none" stroke="rgba(160,180,200,0.2)" strokeWidth={5} />
        <circle cx={32} cy={32} r={r} fill="none" stroke={col} strokeWidth={5} strokeDasharray={`${c * frac} ${c}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.5s linear, stroke 0.5s' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: col }}>{left}</div>
    </div>
  )
}

function RoundTimer({ pct, col }: { pct: number; col: string }) {
  return (
    <div style={{ height: 5, background: 'rgba(160,180,200,0.2)', borderRadius: 3, overflow: 'hidden', width: '100%' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 3, transition: 'width 0.1s linear' }} />
    </div>
  )
}

function HintBanner({ round, text }: { round: number; text: string }) {
  return (
    <div style={{ height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
      {round <= 5 && (
        <div style={{ padding: '6px 20px', borderRadius: 50, background: 'rgba(127,165,138,0.14)', border: '1px solid rgba(127,165,138,0.28)', fontSize: 12, color: 'var(--sage)', fontWeight: 400 }}>
          💡 {text}
        </div>
      )}
    </div>
  )
}

function DoneOverlay({ scoreDisplay, label, col, extra, onRestart, onChangeDiff, onBack }: {
  scoreDisplay: string; label: string; col: string; extra?: string;
  onRestart: () => void; onChangeDiff: () => void; onBack: () => void;
}) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, background: 'rgba(245,242,250,0.78)', backdropFilter: 'blur(16px)', borderRadius: 'inherit', zIndex: 10 }}>
      <div style={{ fontSize: 52 }}>🏆</div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text3)', fontWeight: 300, marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 52, fontWeight: 700, color: col }}>{scoreDisplay}</div>
        {extra && <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, marginTop: 4 }}>{extra}</div>}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={onRestart} style={{ padding: '11px 24px', borderRadius: 50, background: `linear-gradient(140deg,${col},${col}bb)`, color: 'white', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>再来一次</button>
        <button onClick={onChangeDiff} style={{ padding: '11px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.9)', color: 'var(--haze)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>换难度</button>
        <button onClick={onBack} style={{ padding: '11px 20px', borderRadius: 50, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.9)', color: 'var(--text2)', fontWeight: 500, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>返回列表</button>
      </div>
    </div>
  )
}

function IntroModal({ gameId, onDone }: { gameId: string; onDone: () => void }) {
  const info = GAME_INFO[gameId]
  return (
    <div className="gc fade-in" style={{ maxWidth: 520, margin: '0 auto', padding: '36px 40px' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 44, marginBottom: 10 }}>{info.ico}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>{info.name}</div>
        <span style={{ padding: '4px 14px', borderRadius: 50, background: 'rgba(127,165,138,0.12)', color: 'var(--sage)', fontSize: 11, fontWeight: 500 }}>🎯 {info.target}</span>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)', marginBottom: 10, letterSpacing: '0.08em', textTransform: 'uppercase' }}>玩法说明</div>
        {info.howto.map((h, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 9 }}>
            <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(127,165,138,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--sage)', flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65 }}>{h}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '10px 14px', borderRadius: 14, background: 'rgba(160,180,200,0.08)', marginBottom: 10 }}>
        <div style={{ fontSize: 10, color: 'var(--haze)', fontWeight: 600, marginBottom: 3 }}>🔬 科学依据</div>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.65 }}>{info.science}</div>
      </div>
      <div style={{ padding: '9px 14px', borderRadius: 14, background: 'rgba(127,165,138,0.10)', marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: 'var(--sage)', fontWeight: 400 }}>✨ {info.tip}</div>
      </div>
      <button onClick={onDone} style={{ width: '100%', height: 46, borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', border: 'none', color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 6px 22px rgba(127,165,138,0.35)' }}>
        明白了，选择难度 →
      </button>
    </div>
  )
}

function DifficultyPicker({ onPick }: { onPick: (d: Difficulty) => void }) {
  return (
    <div className="fade-in" style={{ maxWidth: 520, margin: '0 auto' }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 18, textAlign: 'center' }}>选择难度</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {(['basic', 'advanced', 'elite'] as Difficulty[]).map(d => {
          const m = DIFF_META[d]
          return (
            <button key={d} onClick={() => onPick(d)}
              style={{ padding: '22px 16px', borderRadius: 22, border: `1.5px solid ${m.col}30`, background: `${m.col}08`, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = `${m.col}1a`; e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={e => { e.currentTarget.style.background = `${m.col}08`; e.currentTarget.style.transform = 'translateY(0)' }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: m.col, marginBottom: 6 }}>{m.label}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, marginBottom: 14, lineHeight: 1.5 }}>{m.sub}</div>
              <div style={{ padding: '7px 0', borderRadius: 50, background: `${m.col}18`, color: m.col, fontSize: 12, fontWeight: 600 }}>开始 →</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── Forest Game ────────────────────────────────────────────────

function ForestGame({ difficulty, onRestart, onChangeDiff, onBack }: { difficulty: Difficulty; onRestart: () => void; onChangeDiff: () => void; onBack: () => void }) {
  const cfg = FOREST_CFG[difficulty]
  const col = DIFF_META[difficulty].col
  const [bflies, setBflies] = useState<{ id: number; x: number; y: number }[]>([])
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(cfg.time)
  const [done, setDone] = useState(false)
  const [round, setRound] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef = useRef<number>(0)
  const timerStarted = useRef(false)
  const scoreRef = useRef(0)

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (spawnRef.current) clearInterval(spawnRef.current)
    setBflies([])
    setDone(true)
    saveSession('forest', scoreRef.current, Math.round((Date.now() - startRef.current) / 1000), Math.min(100, scoreRef.current * 3.5))
  }, [])

  const spawn = useCallback(() => {
    setRound(r => r + 1)
    const id = Date.now() + Math.random()
    setBflies(p => [...p, { id, x: Math.random() * 78 + 4, y: Math.random() * 78 + 4 }])
    setTimeout(() => setBflies(p => p.filter(b => b.id !== id)), cfg.life)
  }, [cfg.life])

  useEffect(() => {
    spawnRef.current = setInterval(spawn, cfg.spawn)
    return () => { if (timerRef.current) clearInterval(timerRef.current); if (spawnRef.current) clearInterval(spawnRef.current) }
  }, [spawn, cfg.spawn])

  const catchB = (id: number) => {
    if (done) return
    if (!timerStarted.current) {
      timerStarted.current = true
      startRef.current = Date.now()
      timerRef.current = setInterval(() => setTimeLeft(t => { if (t <= 1) { stop(); return 0 } return t - 1 }), 1000)
    }
    setBflies(p => p.filter(b => b.id !== id))
    setScore(s => { scoreRef.current = s + 1; return s + 1 })
  }

  return (
    <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>🌲 专注之森 · <span style={{ color: col }}>{DIFF_META[difficulty].label}</span></div>
          <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>追踪并点击随机出现的蝴蝶</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ textAlign: 'center' }}><div style={{ fontSize: 30, fontWeight: 700, color: col }}>{score}</div><div style={{ fontSize: 11, color: 'var(--text3)' }}>捕获</div></div>
          <TimerRing left={timeLeft} total={cfg.time} />
        </div>
      </div>
      <HintBanner round={round} text="蝴蝶出现时尽快点击，不要让它消失！" />
      <div style={{ position: 'relative', background: 'rgba(255,255,255,0.45)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: 36, height: 560, overflow: 'hidden', boxShadow: '0 20px 60px rgba(100,140,200,0.18)' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg,rgba(180,220,200,0.25),rgba(160,200,230,0.2),rgba(200,185,225,0.15))', pointerEvents: 'none' }} />
        {bflies.map(b => (
          <div key={b.id} style={{ position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, fontSize: 36, cursor: 'pointer', animation: 'driftBfly 3.8s ease-in-out infinite', userSelect: 'none', zIndex: 3, filter: 'drop-shadow(0 3px 8px rgba(127,165,138,0.4))' }} onClick={() => catchB(b.id)}>🦋</div>
        ))}
        {done && <DoneOverlay scoreDisplay={`${score}`} label="捕获蝴蝶" extra="只 · 记录已保存" col={col} onRestart={onRestart} onChangeDiff={onChangeDiff} onBack={onBack} />}
      </div>
    </div>
  )
}

// ── N-back Game ────────────────────────────────────────────────

function NBackGame({ difficulty, onRestart, onChangeDiff, onBack }: { difficulty: Difficulty; onRestart: () => void; onChangeDiff: () => void; onBack: () => void }) {
  const cfg = NBACK_CFG[difficulty]
  const col = DIFF_META[difficulty].col
  const [gs, setGs] = useState<'playing' | 'done'>('playing')
  const [seq, setSeq] = useState<string[]>([])
  const [cur, setCur] = useState(-1)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [fas, setFas] = useState(0)
  const [responded, setResponded] = useState(false)
  const [flash, setFlash] = useState<'hit' | 'fa' | null>(null)
  const startRef = useRef<number>(0)
  const firstInteractRef = useRef(false)
  const ivRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const seqRef = useRef<string[]>([])
  const curRef = useRef(-1)
  const respondedRef = useRef(false)
  const hitsRef = useRef(0)
  const missesRef = useRef(0)
  const fasRef = useRef(0)

  useEffect(() => {
    const s: string[] = []
    for (let i = 0; i < cfg.total; i++) {
      if (i >= cfg.n && Math.random() < 0.35) s.push(s[i - cfg.n])
      else { let l: string; do { l = LETTERS[Math.floor(Math.random() * LETTERS.length)] } while (i >= cfg.n && l === s[i - cfg.n]); s.push(l) }
    }
    seqRef.current = s; setSeq(s)
    let idx = 0
    ivRef.current = setInterval(() => {
      if (idx >= s.length) { clearInterval(ivRef.current!); setGs('done'); setCur(-1); saveSession('nback', Math.round(hitsRef.current / Math.max(1, hitsRef.current + missesRef.current + fasRef.current) * 100), Math.round((Date.now() - startRef.current) / 1000)); return }
      if (!respondedRef.current && curRef.current >= cfg.n && seqRef.current[curRef.current] === seqRef.current[curRef.current - cfg.n]) { setMisses(m => { missesRef.current = m + 1; return m + 1 }) }
      setCur(idx); curRef.current = idx; setResponded(false); respondedRef.current = false; setFlash(null); idx++
    }, cfg.interval)
    return () => { if (ivRef.current) clearInterval(ivRef.current) }
  }, [cfg.n, cfg.total, cfg.interval])

  const respond = useCallback(() => {
    if (gs !== 'playing' || cur < cfg.n || responded) return
    if (!firstInteractRef.current) { firstInteractRef.current = true; startRef.current = Date.now() }
    respondedRef.current = true; setResponded(true)
    const isMatch = seq[cur] === seq[cur - cfg.n]
    if (isMatch) { setHits(h => { hitsRef.current = h + 1; return h + 1 }); setFlash('hit') }
    else { setFas(f => { fasRef.current = f + 1; return f + 1 }); setFlash('fa') }
  }, [gs, cur, responded, seq, cfg.n])

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); respond() } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [respond])

  const acc = Math.round(hits / Math.max(1, hits + misses + fas) * 100)

  return (
    <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>🏛️ 记忆宫殿 · {cfg.n}-back · <span style={{ color: col }}>{DIFF_META[difficulty].label}</span></div>
          <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>当前字母与 {cfg.n} 步前相同时响应</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {[['命中', hits, '#5BAD7A'], ['漏报', misses, '#D4A090'], ['误报', fas, '#C95C5C']].map(([l, v, c]) => (
            <div key={String(l)} style={{ textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 700, color: String(c) }}>{v}</div><div style={{ fontSize: 11, color: 'var(--text3)' }}>{l}</div></div>
          ))}
        </div>
      </div>
      <HintBanner round={cur + 1} text={`看到与 ${cfg.n} 步前相同的字母时，立即按空格或点击按钮`} />
      <div style={{ position: 'relative', borderRadius: 36, overflow: 'hidden' }}>
        <div className="gc" style={{ minHeight: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 32, padding: 40 }}>
          {gs === 'playing' && <>
            <div style={{ width: '100%', height: 6, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${((cur + 1) / cfg.total) * 100}%`, background: `linear-gradient(90deg,${col},#7FA58A)`, borderRadius: 50, transition: 'width 0.3s' }} />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>第 {cur + 1} / {cfg.total} 步</div>
            <div style={{
              width: 180, height: 180, borderRadius: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: flash === 'hit' ? 'rgba(91,173,122,0.18)' : flash === 'fa' ? 'rgba(212,160,144,0.18)' : 'rgba(122,156,181,0.10)',
              border: `2.5px solid ${flash === 'hit' ? '#5BAD7A' : flash === 'fa' ? '#D4A090' : 'rgba(122,156,181,0.3)'}`,
              transition: 'all 0.18s', boxShadow: flash === 'hit' ? '0 0 40px rgba(91,173,122,0.3)' : 'none',
            }}>
              <span style={{ fontSize: 80, fontWeight: 700, color: 'var(--haze)', fontFamily: 'monospace' }}>{cur >= 0 ? seq[cur] : '?'}</span>
            </div>
            <button onClick={respond} disabled={responded || cur < cfg.n} style={{
              padding: '16px 52px', borderRadius: 50, fontSize: 16, fontWeight: 600, fontFamily: 'inherit', cursor: responded || cur < cfg.n ? 'default' : 'pointer', border: 'none', transition: 'all 0.2s',
              background: responded ? 'rgba(160,180,200,0.2)' : `linear-gradient(140deg,${col},${col}bb)`,
              color: responded ? 'var(--text3)' : 'white',
              boxShadow: responded ? 'none' : `0 6px 22px ${col}55`,
            }}>
              {cur < cfg.n ? `等待 ${cfg.n} 步…` : responded ? '已响应 ✓' : '匹配！(空格)'}
            </button>
          </>}
        </div>
        {gs === 'done' && <DoneOverlay scoreDisplay={`${acc}%`} label="工作记忆得分" extra={`命中 ${hits} · 漏报 ${misses} · 误报 ${fas} · 已保存`} col={col} onRestart={onRestart} onChangeDiff={onChangeDiff} onBack={onBack} />}
      </div>
    </div>
  )
}

// ── Go/No-Go Game ──────────────────────────────────────────────

function ImpulseGame({ difficulty, onRestart, onChangeDiff, onBack }: { difficulty: Difficulty; onRestart: () => void; onChangeDiff: () => void; onBack: () => void }) {
  const cfg = GONOGO_CFG[difficulty]
  const col = DIFF_META[difficulty].col
  const [gs, setGs] = useState<'playing' | 'done'>('playing')
  const [cur, setCur] = useState<{ type: 'go' | 'nogo' } | null>(null)
  const [trial, setTrial] = useState(0)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [commissions, setCommissions] = useState(0)
  const [flash, setFlash] = useState<'ok' | 'fa' | null>(null)
  const startRef = useRef<number>(0)
  const firstInteractRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const respondedRef = useRef(false)
  const hitsRef = useRef(0); const missRef = useRef(0); const commRef = useRef(0)
  const trialRef = useRef(0)

  const runTrial = useCallback((idx: number) => {
    if (idx >= cfg.trials) {
      setGs('done'); setCur(null)
      saveSession('gonogo', Math.round(hitsRef.current / Math.max(1, hitsRef.current + commRef.current) * 100), Math.round((Date.now() - startRef.current) / 1000))
      return
    }
    const type: 'go' | 'nogo' = Math.random() < cfg.goRate ? 'go' : 'nogo'
    respondedRef.current = false; setFlash(null); setCur({ type })
    timerRef.current = setTimeout(() => {
      if (!respondedRef.current && type === 'go') setMisses(m => { missRef.current = m + 1; return m + 1 })
      setCur(null)
      trialRef.current = idx + 1; setTrial(idx + 1)
      setTimeout(() => runTrial(idx + 1), 350)
    }, cfg.displayMs)
  }, [cfg.trials, cfg.goRate, cfg.displayMs])

  useEffect(() => {
    setTimeout(() => runTrial(0), 400)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [runTrial])

  const respond = useCallback(() => {
    if (gs !== 'playing' || respondedRef.current || !cur) return
    if (!firstInteractRef.current) { firstInteractRef.current = true; startRef.current = Date.now() }
    respondedRef.current = true
    if (cur.type === 'go') { setHits(h => { hitsRef.current = h + 1; return h + 1 }); setFlash('ok') }
    else { setCommissions(c => { commRef.current = c + 1; return c + 1 }); setFlash('fa') }
  }, [gs, cur])

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); respond() } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [respond])

  return (
    <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>🚀 冲动猎人 · <span style={{ color: col }}>{DIFF_META[difficulty].label}</span></div>
          <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>绿色→按空格，红色→忍住</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {[['命中', hits, '#5BAD7A'], ['漏报', misses, '#D4A090'], ['冲动', commissions, '#C95C5C']].map(([l, v, c]) => (
            <div key={String(l)} style={{ textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 700, color: String(c) }}>{v}</div><div style={{ fontSize: 11, color: 'var(--text3)' }}>{l}</div></div>
          ))}
        </div>
      </div>
      <HintBanner round={trial + 1} text="绿色出现→立即按空格，红色出现→保持不动！" />
      <div style={{ position: 'relative', borderRadius: 36, overflow: 'hidden' }}>
        <div className="gc" style={{ minHeight: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40, padding: 40 }}>
          {gs === 'playing' && <>
            <div style={{ width: '100%', height: 6, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(trial / cfg.trials) * 100}%`, background: 'linear-gradient(90deg,#D4A090,#7FA58A)', borderRadius: 50, transition: 'width 0.3s' }} />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>第 {trial + 1} / {cfg.trials} 次</div>
            <div style={{
              width: 200, height: 200, borderRadius: '50%',
              background: cur ? (cur.type === 'go' ? 'radial-gradient(circle,#5BAD7A,#3D9060)' : 'radial-gradient(circle,#C95C5C,#A83A3A)') : 'rgba(200,210,220,0.15)',
              boxShadow: cur ? (cur.type === 'go' ? '0 0 60px rgba(91,173,122,0.55)' : '0 0 60px rgba(201,92,92,0.55)') : 'none',
              border: flash === 'ok' ? '5px solid #5BAD7A' : flash === 'fa' ? '5px solid #C95C5C' : '5px solid transparent',
              transition: 'all 0.1s',
            }} />
            <div style={{ fontSize: 16, color: 'var(--text2)', fontWeight: 300, height: 26 }}>
              {flash === 'ok' && <span style={{ color: '#5BAD7A', fontWeight: 600 }}>✓ 命中！</span>}
              {flash === 'fa' && <span style={{ color: '#C95C5C', fontWeight: 600 }}>✗ 冲动了！</span>}
              {!flash && cur?.type === 'go' && '⬇ 按空格！'}
              {!flash && cur?.type === 'nogo' && '忍住…'}
            </div>
          </>}
        </div>
        {gs === 'done' && <DoneOverlay scoreDisplay={`${Math.round(hits / Math.max(1, hits + commissions) * 100)}%`} label="抑制控制得分" extra={`命中 ${hits} · 漏报 ${misses} · 冲动 ${commissions} · 已保存`} col={col} onRestart={onRestart} onChangeDiff={onChangeDiff} onBack={onBack} />}
      </div>
    </div>
  )
}

// ── Stroop Game ────────────────────────────────────────────────

function StroopGame({ difficulty, onRestart, onChangeDiff, onBack }: { difficulty: Difficulty; onRestart: () => void; onChangeDiff: () => void; onBack: () => void }) {
  const cfg = STROOP_CFG[difficulty]
  const col = DIFF_META[difficulty].col
  const colors = STROOP_COLORS.slice(0, cfg.colors)

  const genItem = () => {
    const wi = Math.floor(Math.random() * colors.length)
    const congruent = Math.random() > cfg.incongruent
    const ii = congruent ? wi : (wi + 1 + Math.floor(Math.random() * (colors.length - 1))) % colors.length
    return { word: colors[wi].word, ink: colors[ii].color, answer: colors[ii].name }
  }

  const [roundKey, setRoundKey] = useState(0)
  const [item, setItem] = useState(() => genItem())
  const [score, setScore] = useState(0)
  const [errors, setErrors] = useState(0)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | 'timeout' | null>(null)
  const [pct, setPct] = useState(100)
  const [gs, setGs] = useState<'playing' | 'done'>('playing')
  const respondedRef = useRef(false)
  const startRef = useRef<number>(0)
  const firstInteractRef = useRef(false)
  const scoreRef = useRef(0); const errRef = useRef(0)

  useEffect(() => {
    if (roundKey >= cfg.total) {
      setGs('done')
      saveSession('stroop', Math.round(scoreRef.current / cfg.total * 100), Math.round((Date.now() - startRef.current) / 1000))
      return
    }
    setItem(genItem()); respondedRef.current = false; setFeedback(null); setPct(100)
    const steps = cfg.responseMs / 80
    const dec = 100 / steps
    const iv = setInterval(() => setPct(p => Math.max(0, p - dec)), 80)
    const to = setTimeout(() => {
      clearInterval(iv)
      if (!respondedRef.current) { setErrors(e => { errRef.current = e + 1; return e + 1 }); setFeedback('timeout') }
      setTimeout(() => setRoundKey(k => k + 1), 380)
    }, cfg.responseMs)
    return () => { clearInterval(iv); clearTimeout(to) }
  }, [roundKey])

  const handleClick = (name: string) => {
    if (respondedRef.current || gs !== 'playing') return
    if (!firstInteractRef.current) { firstInteractRef.current = true; startRef.current = Date.now() }
    respondedRef.current = true
    const ok = name === item.answer
    if (ok) { setScore(s => { scoreRef.current = s + 1; return s + 1 }); setFeedback('correct') }
    else { setErrors(e => { errRef.current = e + 1; return e + 1 }); setFeedback('wrong') }
    setTimeout(() => setRoundKey(k => k + 1), 420)
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (respondedRef.current || gs !== 'playing') return
      const k = e.key.toLowerCase()
      const c = colors.find(c => c.key === k)
      if (!c) return
      if (!firstInteractRef.current) { firstInteractRef.current = true; startRef.current = Date.now() }
      respondedRef.current = true
      const ok = c.name === item.answer
      if (ok) { setScore(s => { scoreRef.current = s + 1; return s + 1 }); setFeedback('correct') }
      else { setErrors(e => { errRef.current = e + 1; return e + 1 }); setFeedback('wrong') }
      setTimeout(() => setRoundKey(k => k + 1), 420)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [gs, item, colors])

  return (
    <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>🎨 斯特鲁普颜色干扰 · <span style={{ color: col }}>{DIFF_META[difficulty].label}</span></div>
          <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>根据墨水颜色选择，忽略文字内容</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 700, color: '#5BAD7A' }}>{score}</div><div style={{ fontSize: 11, color: 'var(--text3)' }}>正确</div></div>
          <div style={{ textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 700, color: '#C95C5C' }}>{errors}</div><div style={{ fontSize: 11, color: 'var(--text3)' }}>错误</div></div>
          <div style={{ textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 700, color: col }}>{roundKey + 1}/{cfg.total}</div><div style={{ fontSize: 11, color: 'var(--text3)' }}>进度</div></div>
        </div>
      </div>
      <HintBanner round={roundKey + 1} text="看墨水颜色，按键盘 R/G/B/Y/P 或点击按钮——忽略文字！" />
      <div style={{ position: 'relative', borderRadius: 36, overflow: 'hidden' }}>
        <div className="gc" style={{ minHeight: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36, padding: '40px 60px' }}>
          {gs === 'playing' && <>
            <RoundTimer pct={pct} col={feedback === 'correct' ? '#5BAD7A' : feedback === 'wrong' ? '#C95C5C' : col} />
            <div style={{ width: '100%', height: 6, background: 'rgba(160,180,200,0.18)', borderRadius: 50, overflow: 'hidden', marginTop: -28 }}>
              <div style={{ height: '100%', width: `${(roundKey / cfg.total) * 100}%`, background: `linear-gradient(90deg,${col},#7FA58A)`, borderRadius: 50, transition: 'width 0.3s' }} />
            </div>
            <div style={{
              padding: '32px 64px', borderRadius: 28,
              background: feedback === 'correct' ? 'rgba(91,173,122,0.12)' : feedback === 'wrong' || feedback === 'timeout' ? 'rgba(201,92,92,0.10)' : 'rgba(255,255,255,0.5)',
              border: `2px solid ${feedback === 'correct' ? '#5BAD7A40' : feedback ? '#C95C5C40' : 'rgba(160,180,200,0.25)'}`,
              transition: 'all 0.15s',
            }}>
              <div style={{ fontSize: 96, fontWeight: 900, color: item.ink, fontFamily: 'inherit', letterSpacing: '-2px', userSelect: 'none' }}>{item.word}</div>
            </div>
            {feedback && (
              <div style={{ fontSize: 15, fontWeight: 600, color: feedback === 'correct' ? '#5BAD7A' : '#C95C5C' }}>
                {feedback === 'correct' ? '✓ 正确！' : feedback === 'wrong' ? '✗ 错误' : '⏱ 超时'}
              </div>
            )}
            {!feedback && <div style={{ fontSize: 14, color: 'var(--text3)', fontWeight: 300 }}>墨水是什么颜色？</div>}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              {colors.map(c => (
                <button key={c.name} onClick={() => handleClick(c.name)} style={{
                  width: 88, height: 68, borderRadius: 18, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  background: c.color, color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
                  boxShadow: `0 4px 16px ${c.color}55`, transition: 'transform 0.12s, box-shadow 0.12s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${c.color}77` }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 4px 16px ${c.color}55` }}>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>{c.name}</span>
                  <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.82, letterSpacing: 1 }}>[{c.key.toUpperCase()}]</span>
                </button>
              ))}
            </div>
          </>}
        </div>
        {gs === 'done' && <DoneOverlay scoreDisplay={`${Math.round(score / cfg.total * 100)}%`} label="认知控制得分" extra={`正确 ${score} · 错误 ${errors} · 已保存`} col={col} onRestart={onRestart} onChangeDiff={onChangeDiff} onBack={onBack} />}
      </div>
    </div>
  )
}

// ── Schulte Game ───────────────────────────────────────────────

function SchulteGame({ difficulty, onRestart, onChangeDiff, onBack }: { difficulty: Difficulty; onRestart: () => void; onChangeDiff: () => void; onBack: () => void }) {
  const cfg = SCHULTE_CFG[difficulty]
  const col = DIFF_META[difficulty].col
  const total = cfg.size * cfg.size

  const shuffle = () => {
    const nums = Array.from({ length: total }, (_, i) => i + 1)
    for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[nums[i], nums[j]] = [nums[j], nums[i]] }
    return nums
  }

  const [grid, setGrid] = useState(() => shuffle())
  const [next, setNext] = useState(1)
  const [elapsed, setElapsed] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const [gs, setGs] = useState<'playing' | 'done'>('playing')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef = useRef<number>(0)
  const timerStarted = useRef(false)

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  const handleClick = (num: number) => {
    if (gs !== 'playing') return
    if (!timerStarted.current) {
      timerStarted.current = true
      startRef.current = Date.now()
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    }
    if (num === next) {
      if (next === total) {
        clearInterval(timerRef.current!); setGs('done')
        const duration = Math.round((Date.now() - startRef.current) / 1000)
        saveSession('schulte', Math.max(1, Math.round(3000 / (duration + 1))), duration)
      } else { setNext(n => n + 1) }
    } else {
      setWrong(num); setTimeout(() => setWrong(null), 500)
    }
  }

  const cellSize = cfg.size === 3 ? 120 : cfg.size === 4 ? 90 : 70
  const mins = Math.floor(elapsed / 60), secs = elapsed % 60
  const timeStr = mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`

  return (
    <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }} className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>🔢 舒尔特方格 {cfg.size}×{cfg.size} · <span style={{ color: col }}>{DIFF_META[difficulty].label}</span></div>
          <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>按顺序点击 1 → {total}，速度越快越好</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 2 }}>下一个</div>
            <div style={{ fontSize: 36, fontWeight: 700, color: col, fontFamily: 'monospace' }}>{gs === 'playing' ? next : '✓'}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 2 }}>用时</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#7A9CB5', fontFamily: 'monospace' }}>{timeStr}</div>
          </div>
        </div>
      </div>
      <HintBanner round={next} text="眼睛保持在方格中心，用余光预判下一个数字的位置" />
      <div style={{ position: 'relative', borderRadius: 36, overflow: 'hidden' }}>
        <div className="gc" style={{ minHeight: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cfg.size}, ${cellSize}px)`, gap: 10 }}>
            {grid.map(num => {
              const done = num < next
              const isWrong = wrong === num
              return (
                <button key={num} onClick={() => handleClick(num)} style={{
                  width: cellSize, height: cellSize, borderRadius: 20,
                  fontSize: cfg.size <= 3 ? 32 : cfg.size <= 4 ? 24 : 20,
                  fontWeight: 700, fontFamily: 'monospace',
                  background: done ? `linear-gradient(140deg,${col},${col}99)` : isWrong ? 'rgba(201,92,92,0.12)' : 'rgba(255,255,255,0.65)',
                  border: done ? 'none' : isWrong ? '2px solid #C95C5C' : '1.5px solid rgba(160,180,200,0.35)',
                  color: done ? 'white' : isWrong ? '#C95C5C' : 'var(--text)',
                  cursor: done ? 'default' : 'pointer',
                  boxShadow: done ? `0 4px 16px ${col}44` : isWrong ? '0 0 16px rgba(201,92,92,0.25)' : '0 2px 8px rgba(120,150,200,0.08)',
                  transition: 'all 0.15s',
                }}>
                  {done ? '✓' : num}
                </button>
              )
            })}
          </div>
        </div>
        {gs === 'done' && <DoneOverlay scoreDisplay={timeStr} label="完成用时" extra={`${cfg.size}×${cfg.size} 方格 · 已保存`} col={col} onRestart={onRestart} onChangeDiff={onChangeDiff} onBack={onBack} />}
      </div>
    </div>
  )
}

// ── Main Training Page ─────────────────────────────────────────

const ALL_GAMES = [
  { id: 'forest',  ico: '🌲', title: '专注之森',       target: '持续性注意', col: '#7FA58A', algo: 'Dual-Stream Transformer · FSRD',   ref: 'Parasuraman, 1984',        unlocked: true },
  { id: 'nback',   ico: '🏛️', title: '记忆宫殿',       target: '工作记忆',   col: '#7A9CB5', algo: 'Bayesian θ Estimation · IRT 3PL', ref: 'Jaeggi et al., 2008',       unlocked: true },
  { id: 'gonogo',  ico: '🚀', title: '冲动猎人',        target: '抑制控制',   col: '#D4A090', algo: 'GAT 抑制节点 · SDT',              ref: 'Aron & Poldrack, 2006',     unlocked: true },
  { id: 'stroop',  ico: '🎨', title: '斯特鲁普颜色干扰', target: '选择性注意', col: '#9B72CF', algo: 'Stroop 干扰范式 · 冲突监控',       ref: 'Stroop, 1935',              unlocked: true },
  { id: 'schulte', ico: '🔢', title: '舒尔特方格',      target: '注意广度',   col: '#5BAD7A', algo: '视觉搜索效率 · 注意广度量化',       ref: 'Schulte, 1920s',            unlocked: true },
]

export default function TrainingPage() {
  const [active, setActive] = useState<string | null>(null)
  const [phase, setPhase] = useState<'intro' | 'select' | 'playing'>('intro')
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [gameKey, setGameKey] = useState(0)

  const openGame = (id: string) => {
    setActive(id)
    const seen = typeof window !== 'undefined' && localStorage.getItem(`xi_intro_${id}`)
    setPhase(seen ? 'select' : 'intro')
    setDifficulty(null)
  }

  const handleBack = () => { setActive(null); setPhase('intro'); setDifficulty(null) }
  const handleChangeDiff = () => { setPhase('select'); setDifficulty(null) }
  const handleRestart = () => setGameKey(k => k + 1)

  if (active) {
    const gameProps = { difficulty: difficulty!, onBack: handleBack, onChangeDiff: handleChangeDiff, onRestart: handleRestart }

    if (phase === 'intro' || phase === 'select') {
      return (
        <div style={{ padding: '32px 44px', maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
            <BackBtn onClick={handleBack} />
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{GAME_INFO[active].ico} {GAME_INFO[active].name}</div>
          </div>
          {phase === 'intro'
            ? <IntroModal gameId={active} onDone={() => { if (typeof window !== 'undefined') localStorage.setItem(`xi_intro_${active}`, '1'); setPhase('select') }} />
            : <DifficultyPicker onPick={d => { setDifficulty(d); setPhase('playing') }} />}
        </div>
      )
    }

    if (phase === 'playing' && difficulty) {
      if (active === 'forest')  return <ForestGame  key={gameKey} {...gameProps} />
      if (active === 'nback')   return <NBackGame   key={gameKey} {...gameProps} />
      if (active === 'gonogo')  return <ImpulseGame key={gameKey} {...gameProps} />
      if (active === 'stroop')  return <StroopGame  key={gameKey} {...gameProps} />
      if (active === 'schulte') return <SchulteGame key={gameKey} {...gameProps} />
    }
  }

  return (
    <div style={{ padding: '40px 44px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>认知训练游戏</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 6, fontWeight: 300 }}>5款循证设计游戏 · 基础 / 进阶 / 竞技三档难度 · 首次游戏含规则介绍</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, marginBottom: 16 }}>
        {ALL_GAMES.slice(0, 3).map(g => (
          <div key={g.id} className="gc" style={{ padding: '26px 22px', display: 'flex', flexDirection: 'column', gap: 14, cursor: 'pointer', transition: 'all 0.25s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 50px rgba(120,150,200,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ width: 52, height: 52, borderRadius: 19, background: `${g.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{g.ico}</div>
              <span style={{ fontSize: 11, padding: '3px 12px', borderRadius: 50, background: `${g.col}15`, color: g.col, fontWeight: 500 }}>🎯 {g.target}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 6 }}>{g.title}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', background: 'rgba(160,180,200,0.10)', borderRadius: 8, padding: '5px 10px', fontFamily: 'monospace', marginBottom: 6 }}>⚙️ {g.algo}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>📚 {g.ref}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['basic', 'advanced', 'elite'] as Difficulty[]).map(d => (
                <span key={d} style={{ flex: 1, textAlign: 'center', padding: '4px 0', borderRadius: 8, background: `${DIFF_META[d].col}12`, color: DIFF_META[d].col, fontSize: 10, fontWeight: 600 }}>{DIFF_META[d].label}</span>
              ))}
            </div>
            <button onClick={() => openGame(g.id)} style={{ width: '100%', height: 42, borderRadius: 50, background: `linear-gradient(140deg,${g.col},${g.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 6px 20px ${g.col}35` }}>
              开始训练 →
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18, marginBottom: 24 }}>
        {ALL_GAMES.slice(3).map(g => (
          <div key={g.id} className="gc" style={{ padding: '26px 22px', display: 'flex', flexDirection: 'column', gap: 14, cursor: 'pointer', transition: 'all 0.25s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 50px rgba(120,150,200,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ width: 52, height: 52, borderRadius: 19, background: `${g.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{g.ico}</div>
              <span style={{ fontSize: 11, padding: '3px 12px', borderRadius: 50, background: `${g.col}15`, color: g.col, fontWeight: 500 }}>🎯 {g.target}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)', marginBottom: 6 }}>{g.title}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', background: 'rgba(160,180,200,0.10)', borderRadius: 8, padding: '5px 10px', fontFamily: 'monospace', marginBottom: 6 }}>⚙️ {g.algo}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>📚 {g.ref}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['basic', 'advanced', 'elite'] as Difficulty[]).map(d => (
                <span key={d} style={{ flex: 1, textAlign: 'center', padding: '4px 0', borderRadius: 8, background: `${DIFF_META[d].col}12`, color: DIFF_META[d].col, fontSize: 10, fontWeight: 600 }}>{DIFF_META[d].label}</span>
              ))}
            </div>
            <button onClick={() => openGame(g.id)} style={{ width: '100%', height: 42, borderRadius: 50, background: `linear-gradient(140deg,${g.col},${g.col}cc)`, border: 'none', color: 'white', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', boxShadow: `0 6px 20px ${g.col}35` }}>
              开始训练 →
            </button>
          </div>
        ))}
      </div>
      <div style={{ padding: '14px 20px', borderRadius: 20, background: 'rgba(127,165,138,0.08)', border: '1px solid rgba(127,165,138,0.14)' }}>
        <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.8 }}>
          <span style={{ fontWeight: 500, color: 'var(--sage)' }}>训练原理：</span>
          FSRD 算法实时分析反应时与错误模式，动态维持心流区间。每局数据同步 GAT 认知图谱，TCN 模型预测7日认知轨迹，指导下次推荐难度。
        </div>
      </div>
    </div>
  )
}
