import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import { useAuth } from '../hooks/useAuth'
import ItemCard from '../components/ItemCard'

export default function Dashboard() {
  const { items, settings, expiringItems, expiredItems, getDaysLeft, removeItem } = useStore()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all') // all | expiring | expired | fresh
  const { profile, user } = useAuth()

  const alertItems = [...expiringItems, ...expiredItems]
  const [dismissedAlerts, setDismissedAlerts] = useState([])
  const visibleAlerts = alertItems.filter(i => !dismissedAlerts.includes(i.id))

  const filteredItems = filter === 'expiring' ? expiringItems
    : filter === 'expired' ? expiredItems
    : filter === 'fresh' ? items.filter(i => getDaysLeft(i.expiryDate) > settings.reminderDays)
    : items

  return (
    <div style={{ paddingBottom: 90 }}>
      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ff7b3a 0%, #ffad6a 100%)',
        padding: '20px 24px 60px',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position:'absolute', top:-30, right:-30, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />

        {/* Top row */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 18 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{
              width:38, height:38, borderRadius:12,
              background:'rgba(255,255,255,0.25)',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:20
            }}>
              {profile?.avatar_url ? <img src={profile.avatar_url} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:12 }} /> : '😊'}
            </div>
            <div>
              <div style={{ fontSize:13, color:'rgba(255,255,255,0.85)' }}>嗨，</div>
              <div style={{ fontSize:16, fontWeight:800, color:'#fff' }}>{profile?.name || user?.email?.split('@')[0] || 'Guest'} 👋</div>
            </div>
          </div>

          <div style={{ position:'relative' }}>
            <button
              onClick={() => navigate('/settings')}
              style={{
                width:38, height:38, borderRadius:12,
                background:'rgba(255,255,255,0.2)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:18, border:'none', color:'#fff',
              }}
            >
              🔔
            </button>
            {visibleAlerts.length > 0 && (
              <span style={{
                position:'absolute', top:-4, right:-4,
                background:'#ef4444', color:'#fff',
                width:18, height:18, borderRadius:'50%',
                fontSize:10, fontWeight:800,
                display:'flex', alignItems:'center', justifyContent:'center',
                border:'2px solid #ffad6a',
              }}>
                {visibleAlerts.length}
              </span>
            )}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display:'flex', gap:10 }}>
          {[
            { num: items.length, label: '食材', color: '#fff' },
            { num: expiringItems.length, label: `${settings.reminderDays}天內到期`, color: '#ffd93d' },
            { num: expiredItems.length, label: '已過期', color: '#ff6b6b' },
          ].map(s => (
            <div key={s.label} style={{
              flex:1, background:'rgba(255,255,255,0.22)',
              borderRadius:14, padding:'12px 10px', textAlign:'center',
            }}>
              <div style={{ fontSize:26, fontWeight:800, color:s.color }}>{s.num}</div>
              <div style={{ fontSize:11, color:'rgba(255,255,255,0.88)', marginTop:2, fontWeight:600 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Wave */}
        <div style={{
          position:'absolute', bottom:-2, left:0, right:0,
          height:50, background:'var(--bg)',
          borderRadius:'60% 60% 0 0 / 100% 100% 0 0',
        }} />
      </div>

      {/* Content */}
      <div style={{ padding:'16px 18px 0' }}>

        {/* Quick Actions */}
        <div style={{ display:'flex', gap:10, marginBottom:18 }}>
          <button
            onClick={() => navigate('/scanner')}
            style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              background:'var(--primary)', color:'#fff',
              border:'none', borderRadius:14, padding:'14px',
              fontSize:14, fontWeight:700,
              boxShadow:'var(--shadow-lg)',
            }}
          >
            📷 掃描條碼
          </button>
          <button
            onClick={() => navigate('/batch')}
            style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              background:'#fff', color:'var(--primary)',
              border:'2px solid var(--primary-border)', borderRadius:14, padding:'14px',
              fontSize:14, fontWeight:700,
              boxShadow:'var(--shadow)',
            }}
          >
            ✏️ 批量輸入
          </button>
        </div>

        {/* Alert cards */}
        {visibleAlerts.map(item => {
          const days = getDaysLeft(item.expiryDate)
          return (
            <div key={item.id} className="fade-in" style={{
              background:'linear-gradient(135deg, #fff1e6, #ffe4cc)',
              border:'1.5px solid #ffc89a', borderRadius:14,
              padding:'14px 16px', marginBottom:12,
              display:'flex', alignItems:'center', gap:12,
            }}>
              <span style={{ fontSize:28 }}>⚠️</span>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:700, color:'#7a2d0a' }}>
                  {item.name} {days < 0 ? '已過期！' : days === 0 ? '今天到期！' : `明天就到期了！`}
                </div>
                <div style={{ fontSize:12, color:'#b05a2a', marginTop:2 }}>
                  {days < 0 ? `過期 ${Math.abs(days)} 天，建議丟棄` : '趕快使用或通知家人！'}
                </div>
              </div>
              <button
                onClick={() => setDismissedAlerts(prev => [...prev, item.id])}
                style={{ background:'none', fontSize:18, color:'#c0a090', padding:'4px' }}
              >
                ✕
              </button>
            </div>
          )
        })}

        {/* Filter Tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:14, overflowX:'auto', paddingBottom:4 }}>
          {[
            { key:'all', label:`全部 (${items.length})` },
            { key:'expiring', label:`快到期 (${expiringItems.length})` },
            { key:'expired', label:`過期 (${expiredItems.length})` },
            { key:'fresh', label:'新鮮' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              style={{
                padding:'7px 14px', borderRadius:20, border:'none',
                background: filter===tab.key ? 'var(--primary)' : '#fff',
                color: filter===tab.key ? '#fff' : 'var(--text-muted)',
                fontSize:12, fontWeight:filter===tab.key ? 700 : 500,
                border: filter===tab.key ? 'none' : '1.5px solid var(--primary-border)',
                whiteSpace:'nowrap', transition:'all 0.2s',
                boxShadow: filter===tab.key ? 'var(--shadow-lg)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Item List */}
        {filteredItems.length === 0 ? (
          <div style={{
            textAlign:'center', padding:'48px 20px',
            color:'var(--text-muted)',
          }}>
            <div style={{ fontSize:56, marginBottom:16 }}>
              {filter === 'expiring' ? '🎉' : filter === 'expired' ? '✅' : '🧊'}
            </div>
            <div style={{ fontSize:16, fontWeight:700, color:'var(--text-dark)', marginBottom:8 }}>
              {filter === 'expiring' ? '太棒了！沒有快到期的食材' :
               filter === 'expired' ? '沒有過期食材，好棒！' :
               '冰箱還是空的'}
            </div>
            <div style={{ fontSize:13 }}>
              {filter === 'all' && '點擊「掃描條碼」或「批量輸入」開始新增食材'}
            </div>
            {filter === 'all' && (
              <button
                onClick={() => navigate('/scanner')}
                style={{
                  marginTop:20, padding:'12px 28px', borderRadius:14,
                  background:'var(--primary)', color:'#fff', border:'none',
                  fontSize:14, fontWeight:700, boxShadow:'var(--shadow-lg)',
                }}
              >
                📷 開始掃描
              </button>
            )}
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {filteredItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                getDaysLeft={getDaysLeft}
                onDelete={removeItem}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
