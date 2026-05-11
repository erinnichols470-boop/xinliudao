'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import type { SessionPayload } from '@/lib/session'
import { useState, useRef, useEffect } from 'react'

const nav = [
  { id: 'dashboard', href: '/dashboard', emoji: '📊', label: '主页' },
  { id: 'assessment', href: '/assessment', emoji: '🧠', label: '测评' },
  { id: 'training', href: '/training', emoji: '🎮', label: '训练' },
  { id: 'mindful', href: '/mindful', emoji: '🌿', label: '冥想' },
  { id: 'coach', href: '/coach', emoji: '💬', label: '小注' },
  { id: 'science', href: '/science', emoji: '📖', label: '科普' },
]

type Msg = { role: 'user' | 'assistant'; content: string }

function FloatingChat() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [inp, setInp] = useState('')
  const [typing, setTyping] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const btmRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && !loaded) {
      fetch('/api/chat').then(r => r.json()).then(d => {
        if (d.messages?.length) {
          setMsgs(d.messages.slice(-20).map((m: { role: string; content: string }) => ({ role: m.role as 'user' | 'assistant', content: m.content })))
        } else {
          setMsgs([{ role: 'assistant', content: '你好！我是小注 ✨\n有什么想聊的，或者需要帮助的吗？' }])
        }
        setLoaded(true)
      }).catch(() => {
        setMsgs([{ role: 'assistant', content: '你好！我是小注 ✨\n有什么想聊的，或者需要帮助的吗？' }])
        setLoaded(true)
      })
    }
  }, [open, loaded])

  useEffect(() => { btmRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing])

  const send = async (text: string) => {
    if (!text.trim() || typing) return
    setMsgs(m => [...m, { role: 'user', content: text }])
    setInp(''); setTyping(true)
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text }) })
      const data = await res.json()
      setMsgs(m => [...m, { role: 'assistant', content: data.reply || '抱歉，我暂时无法回复。' }])
    } catch {
      setMsgs(m => [...m, { role: 'assistant', content: '网络遇到了点问题，请稍后再试 🌐' }])
    }
    setTyping(false)
  }

  return (
    <>
      {open && (
        <div style={{ position: 'fixed', bottom: 90, right: 24, width: 344, height: 468, background: 'rgba(250,248,255,0.96)', backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)', border: '1px solid rgba(255,255,255,0.92)', borderRadius: 24, boxShadow: '0 24px 80px rgba(100,130,200,0.28)', zIndex: 1000, display: 'flex', flexDirection: 'column', animation: 'fadeUp 0.2s ease' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(160,180,200,0.12)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>✨</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>小注</div>
              <div style={{ fontSize: 11, color: 'var(--sage)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--sage)', boxShadow: '0 0 4px rgba(127,165,138,0.6)' }} />
                在线 · 心流岛心理伙伴
              </div>
            </div>
            <Link href="/coach" onClick={() => setOpen(false)} style={{ fontSize: 11, color: 'var(--text3)', textDecoration: 'none', padding: '4px 10px', borderRadius: 20, background: 'rgba(160,180,200,0.12)', flexShrink: 0 }}>全屏</Link>
            <button onClick={() => setOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 16, color: 'var(--text3)', padding: '0 0 0 4px', lineHeight: 1 }}>✕</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexDirection: m.role === 'assistant' ? 'row' : 'row-reverse' }}>
                {m.role === 'assistant' && (
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11 }}>✨</div>
                )}
                <div style={{ maxWidth: '80%', padding: '10px 14px', borderRadius: m.role === 'assistant' ? '18px 18px 18px 4px' : '18px 18px 4px 18px', fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap', fontWeight: 300, ...(m.role === 'assistant' ? { background: 'rgba(255,255,255,0.78)', border: '1px solid rgba(255,255,255,0.92)', color: 'var(--text)', boxShadow: '0 2px 10px rgba(120,150,200,0.08)' } : { background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white' }) }}>
                  {m.content}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>✨</div>
                <div style={{ background: 'rgba(255,255,255,0.78)', border: '1px solid rgba(255,255,255,0.92)', borderRadius: '18px 18px 18px 4px', padding: '10px 16px', display: 'flex', gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--mist)', animation: `dotPulse 1.3s ease ${i * 0.22}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={btmRef} />
          </div>

          <div style={{ padding: '10px 14px 14px', borderTop: '1px solid rgba(160,180,200,0.10)', flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={inp}
                onChange={e => setInp(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(inp)}
                placeholder="和小注说点什么…"
                style={{ flex: 1, background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: 50, padding: '9px 16px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: 'var(--text)', fontWeight: 300 }}
              />
              <button onClick={() => send(inp)} disabled={typing || !inp.trim()} style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', border: 'none', cursor: typing ? 'not-allowed' : 'pointer', fontSize: 14, opacity: (!inp.trim() || typing) ? 0.6 : 1, flexShrink: 0, boxShadow: '0 4px 14px rgba(127,165,138,0.35)' }}>➤</button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: 28, right: 24,
          height: 52, padding: open ? '0 20px' : '0 22px 0 16px',
          borderRadius: 26, border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          background: open ? 'rgba(200,215,230,0.78)' : 'linear-gradient(140deg,#7FA58A,#7A9CB5)',
          boxShadow: open ? '0 4px 16px rgba(120,150,200,0.2)' : '0 10px 36px rgba(127,165,138,0.50)',
          zIndex: 1001, transition: 'all 0.25s',
          backdropFilter: open ? 'blur(10px)' : 'none',
          WebkitBackdropFilter: open ? 'blur(10px)' : 'none',
        }}
      >
        <span style={{ fontSize: open ? 16 : 20 }}>{open ? '✕' : '✨'}</span>
        {!open && <span style={{ fontSize: 14, fontWeight: 600, color: 'white', letterSpacing: 0.3, whiteSpace: 'nowrap' }}>和小注聊聊</span>}
      </button>
    </>
  )
}

export default function AppShell({ children, user }: { children: React.ReactNode; user: SessionPayload }) {
  const pathname = usePathname()
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', position: 'relative', zIndex: 1 }}>
      {/* Sidebar */}
      <nav style={{ width: 84, background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', borderRight: '1px solid rgba(255,255,255,0.85)', boxShadow: '2px 0 20px rgba(120,150,200,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', gap: 4, flexShrink: 0, zIndex: 20 }}>
        <Link href="/" style={{ textDecoration: 'none', marginBottom: 18 }}>
          <div style={{ width: 46, height: 46, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: '0 6px 20px rgba(127,165,138,0.40)', cursor: 'pointer' }}>🌊</div>
        </Link>
        {nav.map(item => {
          const active = pathname.startsWith(item.href)
          return (
            <Link key={item.id} href={item.href} style={{ textDecoration: 'none', width: 54, height: 54, borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, cursor: 'pointer', transition: 'all 0.22s', background: active ? 'rgba(127,165,138,0.22)' : 'transparent', color: active ? 'var(--sage)' : 'var(--text3)' }}>
              <span style={{ fontSize: 18 }}>{item.emoji}</span>
              <span style={{ fontSize: 10, fontWeight: 500 }}>{item.label}</span>
            </Link>
          )
        })}
        <div style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', marginBottom: 8, fontWeight: 300, maxWidth: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
          <form action={logout}>
            <button type="submit" style={{ width: 54, height: 40, borderRadius: 14, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text3)', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="退出登录">🚪</button>
          </form>
        </div>
      </nav>
      {/* Main */}
      <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {children}
      </main>
      {/* Floating Chat — hidden on full coach page */}
      {pathname !== '/coach' && <FloatingChat />}
    </div>
  )
}
