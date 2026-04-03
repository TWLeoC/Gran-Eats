import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import { useAuth } from '../hooks/useAuth'

export default function Settings() {
  const { settings, updateReminderDays } = useStore()
  const { profile, user, logout } = useAuth()
  const navigate = useNavigate()
  const [days, setDays] = useState(settings.reminderDays)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    updateReminderDays(days)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const presets = [1, 2, 3, 5, 7]
  const providers = profile?.auth_providers ?? []
  const providerLabel = providers.includes('google') && providers.includes('line')
    ? '🔵 Google + 💚 LINE'
    : providers.includes('google') ? '🔵 Google 帳號'
    : providers.includes('line') ? '💚 LINE 帳號'
    : ''

  return (
    <div style={{ paddingBottom:90, minHeight:'100vh', background:'var(--bg)' }}>
      {/* Header */}
      <div style={{ background:'linear-gradient(135deg,#ff7b3a,#ffad6a)', padding:'20px 24px 60px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />

        {/* User Card */}
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{
            width:64, height:64, borderRadius:20,
            background:'rgba(255,255,255,0.3)',
            overflow:'hidden',
            border:'3px solid rgba(255,255,255,0.5)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {profile?.avatar_url
              ? <img src={profile.avatar_url} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              : <span style={{ fontSize:32 }}>😊</span>
            }
          </div>
          <div>
            <div style={{ fontSize:22, fontWeight:800, color:'#fff' }}>{profile?.name || user?.email || 'Guest'}</div>
            <div style={{ fontSize:13, color:'rgba(255,255,255,0.85)', marginTop:3 }}>{providerLabel}</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.7)', marginTop:2 }}>{user?.email}</div>
          </div>
        </div>

        <div style={{ position:'absolute', bottom:-2, left:0, right:0, height:50, background:'var(--bg)', borderRadius:'60% 60% 0 0 / 100% 100% 0 0' }} />
      </div>

      <div style={{ padding:'20px 18px' }}>

        {/* Reminder Settings */}
        <div style={{
          background:'#fff', border:'1.5px solid var(--primary-border)',
          borderRadius:16, padding:'20px', marginBottom:16,
          boxShadow:'var(--shadow)',
        }}>
          <div style={{ fontSize:16, fontWeight:800, color:'var(--text-dark)', marginBottom:4 }}>
            🔔 到期提醒設定
          </div>
          <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:18 }}>
            食材到期前幾天發送通知？
          </div>

          <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
            {presets.map(p => (
              <button
                key={p}
                onClick={() => setDays(p)}
                style={{
                  padding:'8px 16px', borderRadius:20, fontSize:14, fontWeight:700,
                  background: days===p ? 'var(--primary)' : '#fff',
                  color: days===p ? '#fff' : 'var(--text-muted)',
                  border:`2px solid ${days===p ? 'var(--primary)' : 'var(--primary-border)'}`,
                  transition:'all 0.2s',
                  boxShadow: days===p ? 'var(--shadow-lg)' : 'none',
                }}
              >
                {p} 天
              </button>
            ))}
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
            <span style={{ fontSize:13, color:'var(--text-muted)', fontWeight:600, whiteSpace:'nowrap' }}>自訂：</span>
            <input
              type="number" min="1" max="30" value={days}
              onChange={e => setDays(Math.max(1, Math.min(30, Number(e.target.value))))}
              style={{
                width:80, padding:'10px 14px', borderRadius:10, textAlign:'center',
                border:'2px solid var(--primary-border)', fontSize:16, fontWeight:700,
                color:'var(--primary)', outline:'none',
              }}
            />
            <span style={{ fontSize:13, color:'var(--text-muted)' }}>天前提醒</span>
          </div>

          <div style={{
            background:'var(--primary-pale)', border:'1.5px solid var(--primary-border)',
            borderRadius:10, padding:'10px 14px',
            fontSize:13, color:'var(--text-mid)', lineHeight:1.6, marginBottom:16,
          }}>
            📌 目前設定：食材到期前 <strong style={{ color:'var(--primary)' }}>{days} 天</strong>時發送提醒
            {days === 1 && '（預設值）'}
          </div>

          <button
            onClick={handleSave}
            style={{
              width:'100%', padding:'13px', borderRadius:12,
              background: saved ? '#4ade80' : 'var(--primary)',
              color:'#fff', border:'none', fontSize:14, fontWeight:700,
              boxShadow:'var(--shadow-lg)', transition:'background 0.3s',
            }}
          >
            {saved ? '✓ 已儲存！' : '儲存設定'}
          </button>
        </div>

        {/* Notification Preview */}
        <div style={{
          background:'#fff', border:'1.5px solid var(--primary-border)',
          borderRadius:16, padding:'20px', marginBottom:16,
          boxShadow:'var(--shadow)',
        }}>
          <div style={{ fontSize:16, fontWeight:800, color:'var(--text-dark)', marginBottom:16 }}>
            📱 通知預覽
          </div>
          <div style={{ background:'#1a1a2a', borderRadius:14, padding:'16px', color:'#fff' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:'#ff7b3a', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🧊</div>
              <div>
                <div style={{ fontSize:13, fontWeight:700 }}>Gran-Eats</div>
                <div style={{ fontSize:11, color:'rgba(255,255,255,0.5)' }}>現在</div>
              </div>
            </div>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>🔔 食材即將到期提醒</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.8)', lineHeight:1.6 }}>
              您的冰箱有 2 項食材將在 {days} 天內到期：<br/>
              🥛 全脂鮮奶 · 🥚 雞蛋<br/>
              請記得盡快使用！
            </div>
          </div>
        </div>

        {/* About */}
        <div style={{
          background:'#fff', border:'1.5px solid var(--primary-border)',
          borderRadius:16, padding:'20px', marginBottom:16,
          boxShadow:'var(--shadow)',
        }}>
          <div style={{ fontSize:16, fontWeight:800, color:'var(--text-dark)', marginBottom:14 }}>ℹ️ 關於</div>
          {[
            { label:'版本', value:'v1.0.0' },
            { label:'登入方式', value: providerLabel || '-' },
            { label:'帳號', value: user?.email || '-' },
          ].map(item => (
            <div key={item.label} style={{
              display:'flex', justifyContent:'space-between', alignItems:'center',
              padding:'10px 0', borderBottom:'1px solid #f5e8dc',
            }}>
              <span style={{ fontSize:13, color:'var(--text-muted)' }}>{item.label}</span>
              <span style={{ fontSize:13, fontWeight:600, color:'var(--text-dark)' }}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          style={{
            width:'100%', padding:'14px', borderRadius:14,
            background:'#fff', color:'#dc2626',
            border:'2px solid #fca5a5', fontSize:14, fontWeight:700,
            display:'flex', alignItems:'center', justifyContent:'center', gap:8,
          }}
        >
          🚪 登出帳號
        </button>

        <p style={{ textAlign:'center', fontSize:12, color:'#c0a090', marginTop:16 }}>
          Gran-Eats · 讓食材不再浪費 🌱
        </p>
      </div>
    </div>
  )
}
