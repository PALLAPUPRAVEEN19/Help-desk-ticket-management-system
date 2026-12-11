import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PriorityBadge from '../components/PriorityBadge.jsx'
import SlaBadge from '../components/SlaBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { getTickets } from '../services/ticketApi.js'
import { PRIORITIES, STATUSES } from '../utils/ticketConstants.js'
import { formatDate, getErrorMessage, getTicketId, getTicketList } from '../utils/ticketUtils.js'
import { useAuth } from '../context/useAuth.js'

function TicketListPage() {
  const { user } = useAuth()
  const isAdmin = user.role === 'ADMIN'
  const [filters, setFilters] = useState({ status: '', priority: '', priorityVerified: '' })
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function loadTickets() {
      setLoading(true)
      setError('')
      try {
        const response = await getTickets(filters, { signal: controller.signal })
        setTickets(getTicketList(response.data))
      } catch (requestError) {
        if (requestError.name !== 'CanceledError') {
          setError(getErrorMessage(requestError))
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadTickets()
    return () => controller.abort()
  }, [filters])

  function updateFilter(event) {
    const { name, value } = event.target
    setFilters((current) => ({ ...current, [name]: value }))
  }

  function clearFilters() {
    setFilters({ status: '', priority: '', priorityVerified: '' })
  }

  const filtersActive = Boolean(filters.status || filters.priority || filters.priorityVerified)

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SUPPORT CENTER</p>
          <h1>{user.role === 'EMPLOYEE' ? 'My tickets' : user.role === 'SUPPORT_STAFF' ? 'Assigned tickets' : 'All tickets'}</h1>
          <p className="page-description">
            {user.role === 'EMPLOYEE'
              ? 'Track your requests and keep every conversation moving.'
              : user.role === 'SUPPORT_STAFF'
                ? 'Review and manage tickets assigned to you.'
                : 'Monitor tickets across the helpdesk.'}
          </p>
        </div>
        {user.role === 'EMPLOYEE' && (
          <Link className="button button-primary heading-action" to="/tickets/new">
            <span aria-hidden="true">+</span> Create ticket
          </Link>
        )}
      </div>

      <div className="list-toolbar">
        <div className="list-count">
          <span className="count-mark" aria-hidden="true" />
          {loading ? 'Loading tickets' : `${tickets.length} ${tickets.length === 1 ? 'ticket' : 'tickets'}`}
        </div>
        <div className="filters">
          <label>
            <span className="sr-only">Filter by status</span>
            <select name="status" value={filters.status} onChange={updateFilter}>
              <option value="">All statuses</option>
              {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by priority</span>
            <select name="priority" value={filters.priority} onChange={updateFilter}>
              <option value="">All priorities</option>
              {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority} priority</option>)}
            </select>
          </label>
          {isAdmin && (
            <label>
              <span className="sr-only">Filter by priority verification</span>
              <select name="priorityVerified" value={filters.priorityVerified} onChange={updateFilter}>
                <option value="">All verification states</option>
                <option value="false">Pending verification</option>
                <option value="true">Verified</option>
              </select>
            </label>
          )}
          <button
            className="button button-quiet clear-filters"
            type="button"
            onClick={clearFilters}
            disabled={!filtersActive}
          >
            Clear filters
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <div className="state-card" role="status">Loading tickets…</div>
      ) : error ? (
        <div className="state-card">
          <p>Tickets could not be loaded.</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="state-card empty-state">
          <span className="empty-icon" aria-hidden="true">✓</span>
          <h2>No tickets found</h2>
          <p>There are no tickets matching these filters. Create one to get started.</p>
          {user.role === 'EMPLOYEE' && <Link className="button button-secondary" to="/tickets/new">Create a ticket</Link>}
        </div>
      ) : (
        <div className="ticket-list">
          {tickets.map((ticket) => {
            const id = getTicketId(ticket)
            const ticketPath = `/tickets/${encodeURIComponent(String(id))}`
            const content = (
              <>
                <div className="ticket-main">
                  <span className="ticket-id">#{String(id).slice(-6)}</span>
                  <h2>{ticket.title || 'Untitled ticket'}</h2>
                  <p>{ticket.description || 'No description provided.'}</p>
                  <p className="ticket-requester">
                    Raised by {ticket.raisedBy || 'Unknown'}
                    {ticket.priorityVerified === false && ticket.requestedPriority
                      ? ` · Requested: ${ticket.requestedPriority} · SLA Deadline: Pending Admin Verification`
                      : ticket.priorityVerified
                        ? ` · Approved: ${ticket.priority}${ticket.slaDeadline ? ` · SLA: ${formatDate(ticket.slaDeadline)}` : ''}`
                        : ''}
                  </p>
                </div>
                <div className="ticket-meta">
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                  <SlaBadge ticket={ticket} />
                  <span className="ticket-date">{formatDate(ticket.createdAt || ticket.created_at)}</span>
                </div>
              </>
            )
            return <Link className="ticket-row" to={ticketPath} key={String(id)}>{content}</Link>
          })}
        </div>
      )}
    </section>
  )
}

export default TicketListPage
