'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { register } from '@/app/actions/auth'

export default function RegisterPage() {
  const [state, action, pending] = useActionState(register, undefined)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1, padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: 420, background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: 32, padding: '40px 36px', boxShadow: '0 20px 60px rgba(100,140,200,0.18)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 16px', boxShadow: '0 6px 20px rgba(127,165,138,0.4)' }}>🌊</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>开始你的心流之旅</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, fontWeight: 300 }}>免费注册，7天完整体验</p>
        </div>

        <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 7 }}>昵称</label>
            <input name="name" type="text" required placeholder="你的名字"
              style={{ width: '100%', height: 46, padding: '0 16px', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(200,220,240,0.5)', borderRadius: 14, fontSize: 14, color: 'var(--text)', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 7 }}>邮箱</label>
            <input name="email" type="email" required placeholder="your@email.com"
              style={{ width: '100%', height: 46, padding: '0 16px', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(200,220,240,0.5)', borderRadius: 14, fontSize: 14, color: 'var(--text)', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 7 }}>密码</label>
            <input name="password" type="password" required placeholder="至少6位"
              style={{ width: '100%', height: 46, padding: '0 16px', background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(200,220,240,0.5)', borderRadius: 14, fontSize: 14, color: 'var(--text)', outline: 'none', fontFamily: 'inherit' }} />
          </div>

          {state?.error && (
            <div style={{ padding: '12px 16px', background: 'rgba(212,160,144,0.15)', border: '1px solid rgba(212,160,144,0.3)', borderRadius: 12, fontSize: 13, color: '#b05a44' }}>
              {state.error}
            </div>
          )}

          <button type="submit" disabled={pending}
            style={{ height: 48, borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 600, fontSize: 15, border: 'none', cursor: pending ? 'not-allowed' : 'pointer', opacity: pending ? 0.7 : 1, boxShadow: '0 6px 22px rgba(127,165,138,0.38)', fontFamily: 'inherit', marginTop: 4 }}>
            {pending ? '注册中…' : '免费注册'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text2)', fontWeight: 300 }}>
          已有账户？{' '}
          <Link href="/login" style={{ color: 'var(--sage)', fontWeight: 500, textDecoration: 'none' }}>立即登录</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: 12, fontSize: 14, color: 'var(--text3)', fontWeight: 300 }}>
          <Link href="/" style={{ color: 'var(--text3)', textDecoration: 'none' }}>← 返回首页</Link>
        </p>
      </div>
    </div>
  )
}
