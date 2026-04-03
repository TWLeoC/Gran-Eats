import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

export default function LineCallback() {
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const [error, setError] = useState('')
  const [status, setStatus] = useState('驗證 LINE 身分...')
  const called = useRef(false) // 防止 StrictMode 執行兩次

  // session 建立後自動跳轉
  useEffect(() => {
    if (isLoggedIn) navigate('/dashboard', { replace: true })
  }, [isLoggedIn])

  useEffect(() => {
    if (called.current) return
    called.current = true

    const code = new URLSearchParams(window.location.search).get('code')
    if (!code) { setError('找不到授權碼'); return }

    const redirectUri = `${window.location.origin}/auth/line/callback`

    ;(async () => {
      const { data, error: fnErr } = await supabase.functions.invoke('line-auth', {
        body: { code, redirectUri },
      })

      console.log('[LINE] fn response:', { data, fnErr })

      if (fnErr) { setError('Edge Function 錯誤：' + fnErr.message); return }
      if (data?.error) { setError('登入失敗：' + data.error); return }
      if (!data?.token_hash) { setError('未收到 token，請重試'); return }

      setStatus('建立登入狀態...')

      const { error: otpErr } = await supabase.auth.verifyOtp({
        token_hash: data.token_hash,
        type: 'magiclink',
      })

      console.log('[LINE] verifyOtp:', otpErr)

      if (otpErr) { setError('驗證失敗：' + otpErr.message); return }
    })()
  }, [])

  if (error) return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'var(--bg)', gap:16, padding:24 }}>
      <div style={{ fontSize:48 }}>⚠️</div>
      <div style={{ fontSize:14, color:'#dc2626', fontWeight:600, textAlign:'center', wordBreak:'break-word', maxWidth:340 }}>{error}</div>
      <button onClick={() => navigate('/')} style={{ padding:'12px 24px', borderRadius:12, background:'var(--primary)', color:'#fff', border:'none', fontSize:14, fontWeight:700 }}>
        返回登入
      </button>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'var(--bg)', gap:16 }}>
      <div style={{ fontSize:48 }}>💚</div>
      <div style={{ fontSize:16, fontWeight:700, color:'var(--text-dark)' }}>{status}</div>
    </div>
  )
}
