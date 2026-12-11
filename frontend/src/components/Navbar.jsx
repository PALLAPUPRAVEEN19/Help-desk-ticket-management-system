import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getErrorMessage } from '../utils/ticketUtils.js'

function Navbar() {
  const { user, loading, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      setLogoutError(getErrorMessage(error))
    }
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="Helpdesk home">
          <span className="brand-mark" aria-hidden="true">H</span>
          <span>helpdesk<span className="brand-accent">.</span></span>
        </Link>
        <div className="nav-links">
          {!loading && user && (
            <>
              <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Tickets
              </NavLink>
              {user.role === 'ADMIN' && (
                <NavLink to="/admin/users" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                  Users
                </NavLink>
              )}
              {user.role === 'EMPLOYEE' && (
                <Link className="button button-primary nav-create" to="/tickets/new">
                  <span aria-hidden="true">+</span> New ticket
                </Link>
              )}
              <span className="nav-user" title={user.role}>{user.name}</span>
              <button className="nav-link nav-logout" type="button" onClick={handleLogout}>Sign out</button>
            </>
          )}
          {!loading && !user && (
            <>
              <Link className="nav-link" to="/login">Sign in</Link>
              <Link className="button button-primary nav-create" to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
      {logoutError && <div className="nav-error" role="alert">{logoutError}</div>}
    </header>
  )
}

export default Navbar
