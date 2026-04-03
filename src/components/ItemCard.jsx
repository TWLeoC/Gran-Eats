export default function ItemCard({ item, getDaysLeft, onDelete }) {
  const days = getDaysLeft(item.expiryDate)
  const status = days < 0 ? 'expired' : days <= 1 ? 'urgent' : days <= 3 ? 'soon' : 'fresh'

  const statusConfig = {
    fresh:   { bg: '#dcfce7', color: '#16a34a', label: '新鮮',  bar: '#4ade80', barW: `${Math.min(100, Math.max(10, days * 3))}%` },
    soon:    { bg: '#fef9c3', color: '#b45309', label: '快到期', bar: '#fbbf24', barW: '35%' },
    urgent:  { bg: '#fee2e2', color: '#dc2626', label: '即將到期', bar: '#f87171', barW: '10%' },
    expired: { bg: '#fee2e2', color: '#dc2626', label: '已過期',  bar: '#f87171', barW: '3%' },
  }
  const cfg = statusConfig[status]

  const daysLabel = days < 0
    ? `已過期 ${Math.abs(days)} 天`
    : days === 0 ? '今天到期！'
    : days === 1 ? '明天到期！'
    : `剩 ${days} 天`

  return (
    <div className="slide-up" style={{
      background: '#fff',
      border: `1.5px solid ${status !== 'fresh' ? cfg.bar + '80' : 'var(--primary-border)'}`,
      borderRadius: 'var(--radius)',
      padding: '14px 16px',
      display: 'flex', alignItems: 'center', gap: 14,
      boxShadow: 'var(--shadow)',
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 13, flexShrink: 0,
        background: cfg.bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 24,
      }}>
        {item.emoji || '📦'}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-dark)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {item.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
          {item.quantity} {item.unit} · 到期：{item.expiryDate}
        </div>
        <div style={{
          height: 5, background: '#f3e0d0', borderRadius: 3, marginTop: 8, overflow: 'hidden'
        }}>
          <div style={{ height: '100%', background: cfg.bar, borderRadius: 3, width: cfg.barW, transition: 'width 0.5s' }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
        <span style={{
          padding: '4px 10px', borderRadius: 20,
          background: cfg.bg, color: cfg.color,
          fontSize: 11, fontWeight: 700,
        }}>
          {cfg.label}
        </span>
        <span style={{ fontSize: 11, color: status === 'fresh' ? 'var(--text-muted)' : cfg.color, fontWeight: 600 }}>
          {daysLabel}
        </span>
        <button
          onClick={() => onDelete(item.id)}
          style={{
            background: 'none', fontSize: 14, color: '#ccc',
            padding: '2px 4px', borderRadius: 4,
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.target.style.color = '#f87171'}
          onMouseLeave={e => e.target.style.color = '#ccc'}
        >
          🗑
        </button>
      </div>
    </div>
  )
}
