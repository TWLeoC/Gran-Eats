import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import BottomNav from './components/BottomNav'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Scanner from './pages/Scanner'
import BatchInput from './pages/BatchInput'
import Group from './pages/Group'
import Settings from './pages/Settings'
import LineCallback from './pages/LineCallback'

function RequireAuth({ children }) {
  const { isLoggedIn, isLoading } = useAuth()
  if (isLoading) return null
  if (!isLoggedIn) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { isLoggedIn, isLoading } = useAuth()
  const location = useLocation()
  const showNav = isLoggedIn && !['/auth/line/callback', '/'].includes(location.pathname)

  if (isLoading) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
        <div style={{ fontSize:48 }}>🧊</div>
      </div>
    )
  }

  return (
    <>
      <Routes>
        <Route path="/" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/auth/line/callback" element={<LineCallback />} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/scanner"   element={<RequireAuth><Scanner /></RequireAuth>} />
        <Route path="/batch"     element={<RequireAuth><BatchInput /></RequireAuth>} />
        <Route path="/group"     element={<RequireAuth><Group /></RequireAuth>} />
        <Route path="/settings"  element={<RequireAuth><Settings /></RequireAuth>} />
        <Route path="*" element={<Navigate to={isLoggedIn ? '/dashboard' : '/'} replace />} />
      </Routes>
      {showNav && <BottomNav />}
    </>
  )
}
