import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import { lookupBarcode, DEMO_BARCODES } from '../hooks/useBarcodeApi'

const STEPS = { INPUT: 'input', SCANNING: 'scanning', RESULT: 'result', DONE: 'done' }

export default function Scanner() {
  const { addItem } = useStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(STEPS.INPUT)
  const [barcode, setBarcode] = useState('')
  const [product, setProduct] = useState(null)
  const [form, setForm] = useState({ quantity: '1', unit: '個', expiryDate: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const inputRef = useRef()

  const today = new Date().toISOString().slice(0, 10)

  const handleLookup = useCallback(async (code) => {
    setError('')
    setLoading(true)
    setStep(STEPS.SCANNING)

    // Simulate scan animation
    await new Promise(r => setTimeout(r, 1200))

    const result = await lookupBarcode(code)
    setLoading(false)

    if (result.found) {
      setProduct(result)
      setForm(prev => ({ ...prev, unit: result.unit || '個' }))
      setStep(STEPS.RESULT)
    } else {
      setProduct({ found: false, barcode: code, name: '', emoji: '📦', unit: '個' })
      setStep(STEPS.RESULT)
    }
  }, [])

  const handleDemoScan = () => {
    const randomBarcode = DEMO_BARCODES[Math.floor(Math.random() * DEMO_BARCODES.length)]
    setBarcode(randomBarcode)
    handleLookup(randomBarcode)
  }

  const handleSave = () => {
    if (!form.expiryDate) { setError('請輸入保存期限'); return }
    const name = product?.found ? product.name : (product?.name || '未知商品')
    addItem({
      name: product?.name || name,
      barcode: product?.barcode || barcode,
      brand: product?.brand || '',
      category: product?.category || '其他',
      emoji: product?.emoji || '📦',
      quantity: form.quantity,
      unit: form.unit,
      expiryDate: form.expiryDate,
    })
    setSaved(true)
    setStep(STEPS.DONE)
  }

  const reset = () => {
    setStep(STEPS.INPUT)
    setBarcode('')
    setProduct(null)
    setForm({ quantity: '1', unit: '個', expiryDate: '' })
    setError('')
    setSaved(false)
  }

  return (
    <div style={{ paddingBottom: 90, minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ff7b3a, #ffad6a)',
        padding: '20px 24px 50px', position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />
        <button onClick={() => navigate(-1)} style={{ background:'rgba(255,255,255,0.2)', border:'none', borderRadius:10, padding:'8px 14px', color:'#fff', fontSize:14, fontWeight:600, marginBottom:14 }}>
          ← 返回
        </button>
        <h1 style={{ fontSize:24, fontWeight:800, color:'#fff' }}>📷 掃描條碼</h1>
        <p style={{ fontSize:13, color:'rgba(255,255,255,0.88)', marginTop:6 }}>掃描或手動輸入條碼查詢商品</p>
        <div style={{ position:'absolute', bottom:-2, left:0, right:0, height:50, background:'var(--bg)', borderRadius:'60% 60% 0 0 / 100% 100% 0 0' }} />
      </div>

      <div style={{ padding: '20px 18px' }}>

        {/* STEP: INPUT */}
        {step === STEPS.INPUT && (
          <div className="slide-up">
            {/* Camera View Mock */}
            <div style={{
              background:'#1a1a2a', borderRadius:20, overflow:'hidden',
              aspectRatio:'4/3', position:'relative', marginBottom:20,
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'var(--shadow-lg)',
            }}>
              <div style={{ textAlign:'center', color:'rgba(255,255,255,0.6)' }}>
                <div style={{ fontSize:48, marginBottom:8 }}>📷</div>
                <div style={{ fontSize:13 }}>相機預覽</div>
                <div style={{ fontSize:11, marginTop:4, opacity:0.6 }}>（Demo 模式：使用模擬掃描）</div>
              </div>
              {/* Scan frame */}
              <div style={{
                position:'absolute', inset:'15%',
                border:'2px solid rgba(255,123,58,0.7)',
                borderRadius:12,
              }}>
                <div style={{ position:'absolute', top:-2, left:-2, width:20, height:20, borderTop:'4px solid var(--primary)', borderLeft:'4px solid var(--primary)', borderRadius:'4px 0 0 0' }} />
                <div style={{ position:'absolute', top:-2, right:-2, width:20, height:20, borderTop:'4px solid var(--primary)', borderRight:'4px solid var(--primary)', borderRadius:'0 4px 0 0' }} />
                <div style={{ position:'absolute', bottom:-2, left:-2, width:20, height:20, borderBottom:'4px solid var(--primary)', borderLeft:'4px solid var(--primary)', borderRadius:'0 0 0 4px' }} />
                <div style={{ position:'absolute', bottom:-2, right:-2, width:20, height:20, borderBottom:'4px solid var(--primary)', borderRight:'4px solid var(--primary)', borderRadius:'0 0 4px 0' }} />
              </div>
            </div>

            {/* Demo scan button */}
            <button
              onClick={handleDemoScan}
              style={{
                width:'100%', padding:'16px', borderRadius:14,
                background:'var(--primary)', color:'#fff', border:'none',
                fontSize:15, fontWeight:700,
                boxShadow:'var(--shadow-lg)', marginBottom:14,
              }}
            >
              ✨ 模擬掃描（Demo）
            </button>

            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
              <div style={{ flex:1, height:1, background:'var(--primary-border)' }} />
              <span style={{ fontSize:12, color:'var(--text-muted)', fontWeight:600 }}>或手動輸入條碼</span>
              <div style={{ flex:1, height:1, background:'var(--primary-border)' }} />
            </div>

            <div style={{ display:'flex', gap:10 }}>
              <input
                ref={inputRef}
                value={barcode}
                onChange={e => setBarcode(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && barcode && handleLookup(barcode)}
                placeholder="輸入條碼號碼..."
                style={{
                  flex:1, padding:'14px 16px', borderRadius:12,
                  border:'2px solid var(--primary-border)',
                  fontSize:14, background:'#fff', color:'var(--text-dark)',
                  outline:'none',
                }}
              />
              <button
                onClick={() => barcode && handleLookup(barcode)}
                disabled={!barcode}
                style={{
                  padding:'14px 20px', borderRadius:12,
                  background: barcode ? 'var(--primary)' : '#e0d0c8',
                  color:'#fff', border:'none', fontSize:14, fontWeight:700,
                  transition:'background 0.2s',
                }}
              >
                查詢
              </button>
            </div>
          </div>
        )}

        {/* STEP: SCANNING */}
        {step === STEPS.SCANNING && (
          <div className="fade-in" style={{ textAlign:'center', padding:'40px 20px' }}>
            <div style={{ fontSize:64, marginBottom:20, animation:'pulse 1s infinite' }}>🔍</div>
            <div style={{ fontSize:18, fontWeight:700, color:'var(--text-dark)', marginBottom:8 }}>
              正在查詢商品資訊...
            </div>
            <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:24 }}>條碼：{barcode}</div>
            <div style={{
              width:200, height:6, background:'var(--primary-border)',
              borderRadius:3, margin:'0 auto', overflow:'hidden',
            }}>
              <div style={{
                height:'100%', background:'var(--primary)', borderRadius:3,
                animation:'scanLine 1.2s ease-in-out infinite',
                width:'40%',
              }} />
            </div>
          </div>
        )}

        {/* STEP: RESULT */}
        {step === STEPS.RESULT && product && (
          <div className="slide-up">
            {/* Product Card */}
            <div style={{
              background:'#fff', border:'1.5px solid var(--primary-border)',
              borderRadius:var_radius, padding:'20px',
              marginBottom:20, boxShadow:'var(--shadow)',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
                <div style={{
                  width:56, height:56, borderRadius:14,
                  background: product.found ? 'var(--primary-pale)' : '#f5f5f5',
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:30,
                }}>
                  {product.emoji || '📦'}
                </div>
                <div style={{ flex:1 }}>
                  {product.found ? (
                    <>
                      <div style={{ fontSize:16, fontWeight:800, color:'var(--text-dark)' }}>{product.name}</div>
                      <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:3 }}>
                        {product.brand && `${product.brand} · `}{product.category}
                      </div>
                      <div style={{ fontSize:11, color:'#4ade80', fontWeight:700, marginTop:4 }}>✓ 找到商品資訊</div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:6 }}>找不到此條碼，請手動輸入：</div>
                      <input
                        value={product.name || ''}
                        onChange={e => setProduct(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="商品名稱..."
                        style={{
                          width:'100%', padding:'10px 14px', borderRadius:10,
                          border:'2px solid var(--primary-border)',
                          fontSize:14, outline:'none',
                        }}
                      />
                    </>
                  )}
                </div>
              </div>
              <div style={{ fontSize:11, color:'#c0a090' }}>條碼：{product.barcode}</div>
            </div>

            {/* Form */}
            <div style={{
              background:'#fff', border:'1.5px solid var(--primary-border)',
              borderRadius:var_radius, padding:'20px', marginBottom:20,
              boxShadow:'var(--shadow)',
            }}>
              <div style={{ fontSize:15, fontWeight:700, color:'var(--text-dark)', marginBottom:16 }}>📝 輸入詳細資訊</div>

              <div style={{ display:'flex', gap:10, marginBottom:14 }}>
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:12, fontWeight:600, color:'var(--text-muted)', display:'block', marginBottom:6 }}>數量</label>
                  <input
                    type="number" min="1" value={form.quantity}
                    onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))}
                    style={{ width:'100%', padding:'11px 14px', borderRadius:10, border:'2px solid var(--primary-border)', fontSize:14, outline:'none' }}
                  />
                </div>
                <div style={{ flex:1 }}>
                  <label style={{ fontSize:12, fontWeight:600, color:'var(--text-muted)', display:'block', marginBottom:6 }}>單位</label>
                  <select
                    value={form.unit}
                    onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}
                    style={{ width:'100%', padding:'11px 14px', borderRadius:10, border:'2px solid var(--primary-border)', fontSize:14, background:'#fff', outline:'none' }}
                  >
                    {['個','瓶','罐','盒','包','袋','條','片','顆','克','公斤','公升','毫升'].map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize:12, fontWeight:600, color:'var(--text-muted)', display:'block', marginBottom:6 }}>
                  保存期限 <span style={{ color:'var(--primary)' }}>*</span>
                </label>
                <input
                  type="date" value={form.expiryDate} min={today}
                  onChange={e => setForm(p => ({ ...p, expiryDate: e.target.value }))}
                  style={{ width:'100%', padding:'11px 14px', borderRadius:10, border:`2px solid ${error ? 'var(--danger)' : 'var(--primary-border)'}`, fontSize:14, outline:'none' }}
                />
                {error && <div style={{ fontSize:12, color:'var(--danger)', marginTop:6 }}>⚠ {error}</div>}
              </div>
            </div>

            <div style={{ display:'flex', gap:10 }}>
              <button
                onClick={reset}
                style={{
                  flex:1, padding:'14px', borderRadius:14,
                  background:'#fff', color:'var(--text-muted)',
                  border:'1.5px solid var(--primary-border)', fontSize:14, fontWeight:600,
                }}
              >
                重新掃描
              </button>
              <button
                onClick={handleSave}
                style={{
                  flex:2, padding:'14px', borderRadius:14,
                  background:'var(--primary)', color:'#fff',
                  border:'none', fontSize:15, fontWeight:700,
                  boxShadow:'var(--shadow-lg)',
                }}
              >
                ✓ 加入冰箱
              </button>
            </div>
          </div>
        )}

        {/* STEP: DONE */}
        {step === STEPS.DONE && (
          <div className="fade-in" style={{ textAlign:'center', padding:'40px 20px' }}>
            <div style={{ fontSize:72, marginBottom:16 }}>🎉</div>
            <div style={{ fontSize:22, fontWeight:800, color:'var(--text-dark)', marginBottom:8 }}>加入成功！</div>
            <div style={{ fontSize:14, color:'var(--text-muted)', marginBottom:32 }}>
              {product?.name} 已加入冰箱
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <button
                onClick={reset}
                style={{
                  padding:'14px 28px', borderRadius:14,
                  background:'#fff', color:'var(--primary)',
                  border:'2px solid var(--primary-border)', fontSize:14, fontWeight:700,
                }}
              >
                繼續掃描
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                style={{
                  padding:'14px 28px', borderRadius:14,
                  background:'var(--primary)', color:'#fff',
                  border:'none', fontSize:14, fontWeight:700,
                  boxShadow:'var(--shadow-lg)',
                }}
              >
                查看冰箱
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Helper since we can't use CSS vars in JS template literals directly
const var_radius = 'var(--radius)'
