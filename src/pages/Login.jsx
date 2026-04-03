import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { loginWithGoogle } = useAuth()
  const LINE_CLIENT_ID = import.meta.env.VITE_LINE_CLIENT_ID

  const handleLine = () => {
    const redirectUri = encodeURIComponent(`${window.location.origin}/auth/line/callback`)
    const state = Math.random().toString(36).slice(2)
    window.location.href = `https://access.line.me/oauth2/v2.1/authorize?response_type=code&client_id=${LINE_CLIENT_ID}&redirect_uri=${redirectUri}&state=${state}&scope=profile%20openid%20email`
  }
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGoogle = async () => {
    setLoading(true)
    setError('')
    try {
      await loginWithGoogle()
    } catch {
      setError('登入失敗，請再試一次')
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #ff7b3a 0%, #ffad6a 100%)',
        padding: '60px 32px 80px',
        textAlign: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position:'absolute', top:-40, right:-40, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />
        <div style={{ position:'absolute', bottom:-20, left:-30, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }} />

        <div style={{ fontSize: 72, marginBottom: 16 }}>🧊</div>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', letterSpacing: -0.5 }}>Gran-Eats</h1>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.88)', marginTop: 10, lineHeight: 1.6 }}>
          掃描條碼・追蹤到期日<br/>讓食材不再浪費！
        </p>

        <div style={{
          position: 'absolute', bottom: -2, left: 0, right: 0,
          height: 50,
          background: 'var(--bg)',
          borderRadius: '60% 60% 0 0 / 100% 100% 0 0',
        }} />
      </div>

      {/* Features */}
      <div style={{ padding: '28px 28px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[
          { icon: '📷', text: '掃描條碼自動帶入商品資訊' },
          { icon: '🔔', text: '到期前自動提醒，不浪費食材' },
          { icon: '👥', text: '共享冰箱，通知全家人' },
        ].map(f => (
          <div key={f.text} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            background: '#fff', border: '1.5px solid var(--primary-border)',
            borderRadius: 14, padding: '14px 18px',
            boxShadow: 'var(--shadow)',
          }}>
            <span style={{ fontSize: 26 }}>{f.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-dark)' }}>{f.text}</span>
          </div>
        ))}
      </div>

      {/* Login Buttons */}
      <div style={{ padding: '32px 28px', marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
          選擇登入方式
        </p>

        {error && (
          <div style={{ textAlign: 'center', fontSize: 13, color: '#dc2626', padding: '8px', background: '#fee2e2', borderRadius: 10 }}>
            ⚠ {error}
          </div>
        )}

        <button
          onClick={handleGoogle}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            background: '#fff', border: '2px solid #e8e0d8',
            borderRadius: 14, padding: '16px',
            fontSize: 15, fontWeight: 700, color: 'var(--text-dark)',
            boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
            opacity: loading ? 0.6 : 1,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          {loading ? '登入中...' : '使用 Google 登入'}
        </button>

        <button
          onClick={handleLine}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            background: '#06C755', border: 'none',
            borderRadius: 14, padding: '16px',
            fontSize: 15, fontWeight: 700, color: '#fff',
            cursor: 'pointer',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
          </svg>
          使用 LINE 登入
        </button>

        <p style={{ textAlign: 'center', fontSize: 12, color: '#c0a090', lineHeight: 1.5 }}>
          登入即代表同意服務條款與隱私政策
        </p>
      </div>
    </div>
  )
}
