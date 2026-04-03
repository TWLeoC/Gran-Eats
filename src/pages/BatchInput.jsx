import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'

const EMOJIS = { '乳製品':'🥛','飲料':'🥤','蔬菜':'🥦','水果':'🍎','肉類':'🥩','海鮮':'🐟','烘焙':'🍞','麵食':'🍜','調味料':'🧂','其他':'📦','熟食':'🍱','豆腐':'🫙' }

function newRow() {
  return { id: Date.now() + Math.random(), name: '', quantity: '1', unit: '個', expiryDate: '', category: '其他', emoji: '📦' }
}

export default function BatchInput() {
  const { addItems } = useStore()
  const navigate = useNavigate()
  const [rows, setRows] = useState([newRow(), newRow(), newRow()])
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState({})

  const updateRow = (id, field, value) => {
    setRows(prev => prev.map(r => {
      if (r.id !== id) return r
      const updated = { ...r, [field]: value }
      if (field === 'category') updated.emoji = EMOJIS[value] || '📦'
      return updated
    }))
    setErrors(prev => ({ ...prev, [`${id}_${field}`]: false }))
  }

  const addRow = () => setRows(prev => [...prev, newRow()])

  const removeRow = (id) => {
    if (rows.length <= 1) return
    setRows(prev => prev.filter(r => r.id !== id))
  }

  const validate = () => {
    const newErrors = {}
    let valid = true
    rows.forEach(row => {
      if (!row.name.trim()) { newErrors[`${row.id}_name`] = true; valid = false }
      if (!row.expiryDate) { newErrors[`${row.id}_expiryDate`] = true; valid = false }
    })
    setErrors(newErrors)
    return valid
  }

  const handleSave = () => {
    if (!validate()) return
    const validRows = rows.filter(r => r.name.trim() && r.expiryDate)
    addItems(validRows)
    setSaved(true)
  }

  if (saved) {
    return (
      <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:32 }}>
        <div style={{ fontSize:72, marginBottom:16 }}>🎊</div>
        <div style={{ fontSize:22, fontWeight:800, color:'var(--text-dark)', marginBottom:8 }}>批量新增完成！</div>
        <div style={{ fontSize:14, color:'var(--text-muted)', marginBottom:32 }}>已新增 {rows.length} 項食材到冰箱</div>
        <div style={{ display:'flex', gap:12 }}>
          <button onClick={() => { setRows([newRow(),newRow(),newRow()]); setSaved(false) }}
            style={{ padding:'14px 24px', borderRadius:14, background:'#fff', color:'var(--primary)', border:'2px solid var(--primary-border)', fontSize:14, fontWeight:700 }}>
            繼續新增
          </button>
          <button onClick={() => navigate('/dashboard')}
            style={{ padding:'14px 24px', borderRadius:14, background:'var(--primary)', color:'#fff', border:'none', fontSize:14, fontWeight:700, boxShadow:'var(--shadow-lg)' }}>
            查看冰箱
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ paddingBottom:180, minHeight:'100vh', background:'var(--bg)' }}>
      {/* Header */}
      <div style={{ background:'linear-gradient(135deg,#ff7b3a,#ffad6a)', padding:'20px 24px 50px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />
        <button onClick={() => navigate(-1)} style={{ background:'rgba(255,255,255,0.2)', border:'none', borderRadius:10, padding:'8px 14px', color:'#fff', fontSize:14, fontWeight:600, marginBottom:14 }}>← 返回</button>
        <h1 style={{ fontSize:24, fontWeight:800, color:'#fff' }}>✏️ 批量輸入</h1>
        <p style={{ fontSize:13, color:'rgba(255,255,255,0.88)', marginTop:6 }}>一次新增多項食材，支援批量設定保存期限</p>
        <div style={{ position:'absolute', bottom:-2, left:0, right:0, height:50, background:'var(--bg)', borderRadius:'60% 60% 0 0 / 100% 100% 0 0' }} />
      </div>

      <div style={{ padding:'20px 18px 0' }}>
        {/* Tip */}
        <div style={{ background:'#fff1e6', border:'1.5px solid var(--primary-border)', borderRadius:12, padding:'12px 16px', marginBottom:18, display:'flex', gap:10, alignItems:'center' }}>
          <span style={{ fontSize:20 }}>💡</span>
          <span style={{ fontSize:13, color:'var(--text-mid)' }}>輸入食材名稱與到期日，點「儲存全部」一次加入冰箱</span>
        </div>

        {/* Column Headers */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 70px 60px 110px 36px', gap:6, marginBottom:6, padding:'0 4px' }}>
          {['食材名稱 *','數量','單位','保存期限 *',''].map(h => (
            <div key={h} style={{ fontSize:11, fontWeight:700, color:'var(--text-muted)', textAlign:'center' }}>{h}</div>
          ))}
        </div>

        {/* Rows */}
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {rows.map((row, idx) => (
            <div key={row.id} className="slide-up" style={{
              background:'#fff', border:'1.5px solid var(--primary-border)',
              borderRadius:12, padding:'12px 14px',
              boxShadow:'var(--shadow)',
            }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 70px 60px 110px 36px', gap:6, alignItems:'center' }}>
                <input
                  value={row.name}
                  onChange={e => updateRow(row.id, 'name', e.target.value)}
                  placeholder={`食材 ${idx+1}...`}
                  style={{
                    padding:'9px 10px', borderRadius:8, fontSize:13,
                    border:`1.5px solid ${errors[`${row.id}_name`] ? 'var(--danger)' : 'var(--primary-border)'}`,
                    outline:'none', width:'100%',
                  }}
                />
                <input
                  type="number" min="1" value={row.quantity}
                  onChange={e => updateRow(row.id, 'quantity', e.target.value)}
                  style={{ padding:'9px 8px', borderRadius:8, fontSize:13, border:'1.5px solid var(--primary-border)', outline:'none', width:'100%', textAlign:'center' }}
                />
                <select
                  value={row.unit}
                  onChange={e => updateRow(row.id, 'unit', e.target.value)}
                  style={{ padding:'9px 4px', borderRadius:8, fontSize:12, border:'1.5px solid var(--primary-border)', background:'#fff', outline:'none', width:'100%' }}
                >
                  {['個','瓶','罐','盒','包','袋','條','片','顆','克','公斤','公升','毫升'].map(u => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
                <input
                  type="date" value={row.expiryDate}
                  onChange={e => updateRow(row.id, 'expiryDate', e.target.value)}
                  style={{
                    padding:'9px 8px', borderRadius:8, fontSize:11,
                    border:`1.5px solid ${errors[`${row.id}_expiryDate`] ? 'var(--danger)' : 'var(--primary-border)'}`,
                    outline:'none', width:'100%',
                  }}
                />
                <button
                  onClick={() => removeRow(row.id)}
                  style={{ background:'none', fontSize:18, color:'#ddd', borderRadius:8, padding:4, transition:'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color='#f87171'}
                  onMouseLeave={e => e.target.style.color='#ddd'}
                >
                  ✕
                </button>
              </div>

              {/* Category row */}
              <div style={{ display:'flex', gap:6, marginTop:8, flexWrap:'wrap' }}>
                <span style={{ fontSize:11, color:'var(--text-muted)', alignSelf:'center' }}>類別：</span>
                {Object.keys(EMOJIS).slice(0,6).map(cat => (
                  <button
                    key={cat}
                    onClick={() => updateRow(row.id, 'category', cat)}
                    style={{
                      padding:'3px 9px', borderRadius:20, fontSize:11, fontWeight:600,
                      background: row.category === cat ? 'var(--primary)' : '#fff',
                      color: row.category === cat ? '#fff' : 'var(--text-muted)',
                      border:`1px solid ${row.category === cat ? 'var(--primary)' : 'var(--primary-border)'}`,
                      transition:'all 0.2s',
                    }}
                  >
                    {EMOJIS[cat]} {cat}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Add Row */}
        <button
          onClick={addRow}
          style={{
            width:'100%', marginTop:12, padding:'13px',
            borderRadius:12, border:'2px dashed var(--primary-border)',
            background:'transparent', color:'var(--primary)',
            fontSize:14, fontWeight:600, display:'flex',
            alignItems:'center', justifyContent:'center', gap:8,
          }}
        >
          + 新增一列
        </button>

        {/* Object Error summary */}
        {Object.keys(errors).some(k => errors[k]) && (
          <div style={{ background:'var(--danger-bg)', border:'1.5px solid #fca5a5', borderRadius:10, padding:'10px 14px', marginTop:12, fontSize:13, color:'var(--danger-text)' }}>
            ⚠ 請填寫所有標示 * 的必填欄位
          </div>
        )}
      </div>

      {/* Save Bar */}
      <div style={{
        position:'fixed', bottom:64, left:'50%', transform:'translateX(-50%)',
        width:'100%', maxWidth:480,
        background:'#fff', borderTop:'1.5px solid var(--primary-border)',
        padding:'14px 18px 20px',
        boxShadow:'0 -3px 16px rgba(255,100,30,0.12)',
      }}>
        <div style={{ fontSize:12, color:'var(--text-muted)', textAlign:'center', marginBottom:10 }}>
          共 {rows.length} 項食材
        </div>
        <button
          onClick={handleSave}
          style={{
            width:'100%', padding:'15px', borderRadius:14,
            background:'var(--primary)', color:'#fff', border:'none',
            fontSize:15, fontWeight:700, boxShadow:'var(--shadow-lg)',
          }}
        >
          ✓ 儲存全部到冰箱
        </button>
      </div>
    </div>
  )
}
