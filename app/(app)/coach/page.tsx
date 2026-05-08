'use client'
import { useState, useEffect, useRef } from 'react'

type Message = { role: 'user' | 'assistant'; content: string; createdAt?: string }

const QUICK = ['我现在好想刷短视频', '分数降了，好沮丧', '帮我制定训练计划', '睡前怎么放松大脑']

export default function CoachPage() {
  const [msgs, setMsgs] = useState<Message[]>([])
  const [inp, setInp] = useState('')
  const [typing, setTyping] = useState(false)
  const [loading, setLoading] = useState(true)
  const btmRef = useRef<HTMLDivElement>(null)

  // Load history from server
  useEffect(() => {
    fetch('/api/chat').then(r => r.json()).then(d => {
      if (d.messages?.length) {
        setMsgs(d.messages.map((m: { role: string; content: string; createdAt: string }) => ({ role: m.role as 'user' | 'assistant', content: m.content })))
      } else {
        setMsgs([
          { role: 'assistant', content: '你好呀 👋 我是小注，心流岛的专属心理伙伴。\n\n今天想聊些什么？关于注意力、训练进度、情绪状态，什么都可以聊。' },
          { role: 'assistant', content: '💡 你可以试试问我：\n• "我现在好想刷短视频"\n• "今天分数降了，好沮丧"\n• "帮我制定8周训练计划"\n• "睡前怎么放松大脑？"' },
        ])
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  useEffect(() => { btmRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing])

  const send = async (text: string) => {
    if (!text.trim()) return
    setMsgs(m => [...m, { role: 'user', content: text }])
    setInp(''); setTyping(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()
      setTyping(false)
      setMsgs(m => [...m, { role: 'assistant', content: data.reply || '抱歉，我暂时无法回复，请稍后再试。' }])
    } catch {
      setTyping(false)
      setMsgs(m => [...m, { role: 'assistant', content: '网络似乎遇到了小问题 🌐 请稍后再试。你也可以直接前往训练模块开始今天的练习！' }])
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{ padding: '20px 32px', background: 'rgba(255,255,255,0.58)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', borderBottom: '1px solid rgba(255,255,255,0.82)', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 2px 12px rgba(120,150,200,0.07)', flexShrink: 0 }}>
        <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(127,165,138,0.35)', fontSize: 20 }}>✨</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>小注</div>
          <div style={{ fontSize: 12, color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 300 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)', boxShadow: '0 0 6px rgba(127,165,138,0.6)' }} />在线 · 心流岛专属心理伙伴 · 对话已保存
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {['个性化记忆', '情绪识别'].map(b => <span key={b} style={{ padding: '4px 12px', borderRadius: 50, background: b === '个性化记忆' ? 'rgba(127,165,138,0.15)' : 'rgba(122,156,181,0.15)', color: b === '个性化记忆' ? 'var(--sage)' : 'var(--haze)', fontSize: 11, fontWeight: 500 }}>{b}</span>)}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {loading && <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>加载对话中…</div>}
        {msgs.map((m, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexDirection: m.role === 'assistant' ? 'row' : 'row-reverse', animation: 'fadeUp 0.35s ease' }}>
            {m.role === 'assistant' && <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14 }}>✨</div>}
            <div style={{ maxWidth: '68%', padding: '14px 18px', borderRadius: m.role === 'assistant' ? '22px 22px 22px 6px' : '22px 22px 6px 22px', fontSize: 14, lineHeight: 1.75, whiteSpace: 'pre-wrap', fontWeight: 300, ...(m.role === 'assistant' ? { background: 'rgba(255,255,255,0.68)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.88)', color: 'var(--text)', boxShadow: '0 4px 18px rgba(120,150,200,0.10)' } : { background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', boxShadow: '0 6px 20px rgba(127,165,138,0.38)' }) }}>
              {m.content}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>✨</div>
            <div style={{ background: 'rgba(255,255,255,0.68)', border: '1px solid rgba(255,255,255,0.88)', borderRadius: '22px 22px 22px 6px', padding: '14px 20px', display: 'flex', gap: 5 }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--mist)', animation: `dotPulse 1.3s ease ${i * 0.22}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={btmRef} />
      </div>

      {/* Quick buttons */}
      <div style={{ padding: '10px 32px 0', display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 }}>
        {QUICK.map(q => <button key={q} onClick={() => send(q)} style={{ padding: '8px 16px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', cursor: 'pointer', fontSize: 12, color: 'var(--text2)', fontFamily: 'inherit', backdropFilter: 'blur(10px)' }}>{q}</button>)}
      </div>

      {/* Input */}
      <div style={{ padding: '14px 32px 24px', display: 'flex', gap: 10, background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderTop: '1px solid rgba(255,255,255,0.82)', flexShrink: 0 }}>
        <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(inp)}
          placeholder="和小注聊聊你的状态…"
          style={{ flex: 1, background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: 50, padding: '13px 20px', color: 'var(--text)', fontFamily: 'inherit', fontSize: 14, outline: 'none', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9)', fontWeight: 300 }} />
        <button onClick={() => send(inp)} disabled={typing || !inp.trim()} style={{ borderRadius: '50%', width: 46, height: 46, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', border: 'none', cursor: typing ? 'not-allowed' : 'pointer', flexShrink: 0, fontSize: 18, opacity: (!inp.trim() || typing) ? 0.6 : 1, boxShadow: '0 6px 22px rgba(127,165,138,0.38)' }}>➤</button>
      </div>
    </div>
  )
}
