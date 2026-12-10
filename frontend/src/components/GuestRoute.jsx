import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="state-card" role="status">Checking your session…</div>
  return user ? <Navigate to="/" replace /> : children
}

export default GuestRoute
