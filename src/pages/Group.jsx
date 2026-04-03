import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'

export default function Group() {
  const { groupMembers, addMember, removeMember } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', contact: '', type: 'line' })
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 2500)
  }

  const handleAdd = () => {
    if (!form.name.trim()) { setError('請輸入名稱'); return }
    if (!form.contact.trim()) { setError('請輸入聯絡方式'); return }
    if (groupMembers.length >= 5) { setError('最多只能新增 5 人'); return }
    const ok = addMember({ name: form.name.trim(), contact: form.contact.trim(), type: form.type })
    if (ok) {
      setForm({ name: '', contact: '', type: 'line' })
      setError('')
      setShowForm(false)
      showToast(`✓ 已新增 ${form.name}`)
    }
  }

  const handleRemove = (id, name) => {
    removeMember(id)
    showToast(`已移除 ${name}`)
  }

  const typeConfig = {
    line:  { color: '#06C755', bg: '#e6f9ee', icon: '💬', label: 'LINE' },
    email: { color: '#4285F4', bg: '#e8f0fe', icon: '✉️', label: 'Email' },
  }

  return (
    <div style={{ paddingBottom:90, minHeight:'100vh', background:'var(--bg)' }}>
      {/* Toast */}
      {toastMsg && (
        <div style={{
          position:'fixed', top:20, left:'50%', transform:'translateX(-50%)',
          background:'var(--text-dark)', color:'#fff', borderRadius:12,
          padding:'10px 20px', fontSize:13, fontWeight:600,
          zIndex:9999, boxShadow:'0 4px 20px rgba(0,0,0,0.2)',
          animation:'slideUp 0.3s ease-out',
        }}>
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <div style={{ background:'linear-gradient(135deg,#ff7b3a,#ffad6a)', padding:'20px 24px 50px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />
        <h1 style={{ fontSize:24, fontWeight:800, color:'#fff', marginBottom:6 }}>👥 通知群組</h1>
        <p style={{ fontSize:13, color:'rgba(255,255,255,0.88)' }}>設定到期提醒的通知對象（最多 5 人）</p>

        <div style={{
          marginTop:16, background:'rgba(255,255,255,0.2)',
          borderRadius:14, padding:'12px 16px', display:'inline-flex', gap:8, alignItems:'center',
        }}>
          <span style={{ fontSize:20 }}>👤</span>
          <span style={{ fontSize:14, fontWeight:700, color:'#fff' }}>{groupMembers.length} / 5 位成員</span>
          <div style={{ display:'flex', marginLeft:4 }}>
            {[0,1,2,3,4].map(i => (
              <div key={i} style={{
                width:10, height:10, borderRadius:'50%', marginLeft:3,
                background: i < groupMembers.length ? '#fff' : 'rgba(255,255,255,0.3)',
              }} />
            ))}
          </div>
        </div>

        <div style={{ position:'absolute', bottom:-2, left:0, right:0, height:50, background:'var(--bg)', borderRadius:'60% 60% 0 0 / 100% 100% 0 0' }} />
      </div>

      <div style={{ padding:'20px 18px' }}>
        {/* Info Card */}
        <div style={{ background:'#fff1e6', border:'1.5px solid var(--primary-border)', borderRadius:12, padding:'12px 16px', marginBottom:18, display:'flex', gap:10, alignItems:'flex-start' }}>
          <span style={{ fontSize:18 }}>ℹ️</span>
          <div style={{ fontSize:13, color:'var(--text-mid)', lineHeight:1.6 }}>
            食材快到期時，系統會自動通知群組內的所有成員。<br/>
            <span style={{ color:'var(--primary)', fontWeight:600 }}>正式版本</span>將串接 LINE Notify 與 Email 通知。
          </div>
        </div>

        {/* Member List */}
        {groupMembers.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px 20px', color:'var(--text-muted)' }}>
            <div style={{ fontSize:52, marginBottom:12 }}>👤</div>
            <div style={{ fontSize:15, fontWeight:700, color:'var(--text-dark)', marginBottom:6 }}>還沒有成員</div>
            <div style={{ fontSize:13 }}>新增成員後，食材到期時會自動通知他們</div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
            {groupMembers.map((member, idx) => {
              const cfg = typeConfig[member.type] || typeConfig.line
              return (
                <div key={member.id} className="slide-up" style={{
                  background:'#fff', border:'1.5px solid var(--primary-border)',
                  borderRadius:14, padding:'14px 16px',
                  display:'flex', alignItems:'center', gap:14,
                  boxShadow:'var(--shadow)',
                }}>
                  <div style={{
                    width:44, height:44, borderRadius:12,
                    background: cfg.bg, display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:22, flexShrink:0,
                  }}>
                    {cfg.icon}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:15, fontWeight:700, color:'var(--text-dark)' }}>{member.name}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {member.contact}
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
                    <span style={{
                      padding:'3px 9px', borderRadius:20, fontSize:11, fontWeight:700,
                      background: cfg.bg, color: cfg.color,
                    }}>
                      {cfg.label}
                    </span>
                    <button
                      onClick={() => handleRemove(member.id, member.name)}
                      style={{
                        background:'none', fontSize:18, color:'#ddd', padding:'4px', borderRadius:8,
                        transition:'color 0.2s',
                      }}
                      onMouseEnter={e => e.target.style.color='#f87171'}
                      onMouseLeave={e => e.target.style.color='#ddd'}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Add Form */}
        {showForm ? (
          <div className="slide-up" style={{
            background:'#fff', border:'1.5px solid var(--primary-border)',
            borderRadius:16, padding:'20px', boxShadow:'var(--shadow)',
          }}>
            <div style={{ fontSize:15, fontWeight:700, color:'var(--text-dark)', marginBottom:16 }}>新增成員</div>

            <div style={{ marginBottom:12 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'var(--text-muted)', display:'block', marginBottom:6 }}>名稱 *</label>
              <input
                value={form.name}
                onChange={e => { setForm(p => ({ ...p, name: e.target.value })); setError('') }}
                placeholder="例：媽媽、老公..."
                style={{
                  width:'100%', padding:'12px 14px', borderRadius:10,
                  border:`2px solid ${error && !form.name ? 'var(--danger)' : 'var(--primary-border)'}`,
                  fontSize:14, outline:'none',
                }}
              />
            </div>

            {/* Type Toggle */}
            <div style={{ marginBottom:12 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'var(--text-muted)', display:'block', marginBottom:6 }}>通知方式</label>
              <div style={{ display:'flex', gap:8 }}>
                {[
                  { key:'line', label:'💬 LINE', color:'#06C755' },
                  { key:'email', label:'✉️ Email', color:'#4285F4' },
                ].map(t => (
                  <button
                    key={t.key}
                    onClick={() => setForm(p => ({ ...p, type: t.key }))}
                    style={{
                      flex:1, padding:'10px', borderRadius:10, fontSize:13, fontWeight:700,
                      border:`2px solid ${form.type===t.key ? t.color : 'var(--primary-border)'}`,
                      background: form.type===t.key ? t.color : '#fff',
                      color: form.type===t.key ? '#fff' : 'var(--text-muted)',
                      transition:'all 0.2s',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'var(--text-muted)', display:'block', marginBottom:6 }}>
                {form.type === 'line' ? 'LINE ID' : 'Email 地址'} *
              </label>
              <input
                value={form.contact}
                onChange={e => { setForm(p => ({ ...p, contact: e.target.value })); setError('') }}
                placeholder={form.type === 'line' ? '@lineID 或手機號碼...' : 'name@example.com...'}
                type={form.type === 'email' ? 'email' : 'text'}
                style={{
                  width:'100%', padding:'12px 14px', borderRadius:10,
                  border:`2px solid ${error && !form.contact ? 'var(--danger)' : 'var(--primary-border)'}`,
                  fontSize:14, outline:'none',
                }}
              />
            </div>

            {error && <div style={{ fontSize:12, color:'var(--danger)', marginBottom:12 }}>⚠ {error}</div>}

            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => { setShowForm(false); setError('') }}
                style={{ flex:1, padding:'13px', borderRadius:12, background:'#fff', color:'var(--text-muted)', border:'1.5px solid var(--primary-border)', fontSize:14, fontWeight:600 }}>
                取消
              </button>
              <button onClick={handleAdd}
                style={{ flex:2, padding:'13px', borderRadius:12, background:'var(--primary)', color:'#fff', border:'none', fontSize:14, fontWeight:700, boxShadow:'var(--shadow-lg)' }}>
                確認新增
              </button>
            </div>
          </div>
        ) : (
          groupMembers.length < 5 && (
            <button
              onClick={() => setShowForm(true)}
              style={{
                width:'100%', padding:'15px', borderRadius:14,
                border:'2px dashed var(--primary-border)',
                background:'transparent', color:'var(--primary)',
                fontSize:14, fontWeight:700,
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              }}
            >
              + 新增成員（還可新增 {5 - groupMembers.length} 人）
            </button>
          )
        )}

        {groupMembers.length >= 5 && !showForm && (
          <div style={{ textAlign:'center', fontSize:13, color:'var(--text-muted)', padding:'12px', background:'#fff1e6', borderRadius:10 }}>
            已達到最多 5 人上限
          </div>
        )}
      </div>
    </div>
  )
}
