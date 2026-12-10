import { Link, NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="Helpdesk home">
          <span className="brand-mark" aria-hidden="true">H</span>
          <span>helpdesk<span className="brand-accent">.</span></span>
        </Link>
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Tickets
          </NavLink>
          <Link className="button button-primary nav-create" to="/tickets/new">
            <span aria-hidden="true">+</span> New ticket
          </Link>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
