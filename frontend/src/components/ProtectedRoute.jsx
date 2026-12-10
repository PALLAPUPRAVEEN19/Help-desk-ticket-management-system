import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function ProtectedRoute({ children, roles }) {
  const { user, loading, error, refreshUser } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="state-card" role="status">Checking your session…</div>
  }

  if (error && !user) {
    return (
      <div className="page-section">
        <div className="alert alert-error" role="alert">{error}</div>
        <button className="button button-secondary" type="button" onClick={() => refreshUser().catch(() => {})}>
          Retry
        </button>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default ProtectedRoute
