import { useLocation, useNavigate } from 'react-router-dom'

const NAV = [
  { path: '/dashboard', icon: '🏠', label: '首頁' },
  { path: '/scanner',   icon: '📷', label: '掃描' },
  { path: '/batch',     icon: '✏️',  label: '批量' },
  { path: '/group',     icon: '👥', label: '群組' },
  { path: '/settings',  icon: '⚙️',  label: '設定' },
]

export default function BottomNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 480,
      background: '#fff',
      borderTop: '1.5px solid var(--primary-border)',
      display: 'flex', alignItems: 'center',
      paddingBottom: 'env(safe-area-inset-bottom)',
      zIndex: 100,
      boxShadow: '0 -2px 12px rgba(255,100,30,0.08)',
    }}>
      {NAV.map(item => {
        const active = pathname.startsWith(item.path)
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 2,
              padding: '10px 0 8px',
              background: 'none', border: 'none',
              color: active ? 'var(--primary)' : '#c0a090',
              transition: 'color 0.2s',
            }}
          >
            <span style={{ fontSize: 22, lineHeight: 1, filter: active ? 'none' : 'grayscale(50%)' }}>
              {item.icon}
            </span>
            <span style={{
              fontSize: 10, fontWeight: active ? 700 : 500,
              letterSpacing: '0.3px',
            }}>
              {item.label}
            </span>
            {active && (
              <span style={{
                position: 'absolute', bottom: 0,
                width: 4, height: 4, borderRadius: '50%',
                background: 'var(--primary)', marginTop: 2,
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
