import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PriorityBadge from '../components/PriorityBadge.jsx'
import SlaBadge from '../components/SlaBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/useAuth.js'
import { addTicketComment, assignTicket, getTicket, updateTicketPriority, updateTicketStatus, verifyTicketPriority } from '../services/ticketApi.js'
import { getUsers } from '../services/userApi.js'
import { PRIORITIES, STATUSES } from '../utils/ticketConstants.js'
import { formatDate, getErrorMessage, getTicketRecord } from '../utils/ticketUtils.js'

function isNotFoundError(error) {
  return error.response?.status === 404
}

async function requestTicketDetails(id, signal) {
  const response = await getTicket(id, { signal })
  return getTicketRecord(response.data)
}

function TicketDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const canManage = ['SUPPORT_STAFF', 'ADMIN'].includes(user.role)
  const isAdmin = user.role === 'ADMIN'
  const [ticket, setTicket] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [newStatus, setNewStatus] = useState('Open')
  const [newPriority, setNewPriority] = useState('Medium')
  const [comment, setComment] = useState({ text: '' })
  const [commentErrors, setCommentErrors] = useState({})
  const [supportStaff, setSupportStaff] = useState([])
  const [assigneeId, setAssigneeId] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updatingPriority, setUpdatingPriority] = useState(false)
  const [verifyingPriority, setVerifyingPriority] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')

  const loadTicket = useCallback(async (signal, showLoading = true) => {
    if (showLoading) setLoading(true)
    setError('')
    try {
      const loadedTicket = await requestTicketDetails(id, signal)
      setTicket(loadedTicket)
      setNewStatus(loadedTicket.status || 'Open')
      setNewPriority((loadedTicket.priorityVerified ? loadedTicket.priority : loadedTicket.requestedPriority || loadedTicket.priority) || 'Medium')
      setAssigneeId(loadedTicket.assignedTo ? String(loadedTicket.assignedTo) : '')
      setNotFound(false)
    } catch (requestError) {
      if (requestError.name !== 'CanceledError') {
        setNotFound(isNotFoundError(requestError))
        if (isNotFoundError(requestError)) setTicket(null)
        setError(isNotFoundError(requestError) ? 'Ticket not found.' : getErrorMessage(requestError))
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [id])

  useEffect(() => {
    const controller = new AbortController()
    async function fetchTicket() {
      try {
        const loadedTicket = await requestTicketDetails(id, controller.signal)
        setTicket(loadedTicket)
        setNewStatus(loadedTicket.status || 'Open')
        setNewPriority((loadedTicket.priorityVerified ? loadedTicket.priority : loadedTicket.requestedPriority || loadedTicket.priority) || 'Medium')
        setAssigneeId(loadedTicket.assignedTo ? String(loadedTicket.assignedTo) : '')
        setLoadedId(id)
        setNotFound(false)
        setError('')
      } catch (requestError) {
        if (requestError.name !== 'CanceledError') {
          setTicket(null)
          setNotFound(isNotFoundError(requestError))
          setError(isNotFoundError(requestError) ? 'Ticket not found.' : getErrorMessage(requestError))
          setLoadedId(id)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchTicket()
    return () => controller.abort()
  }, [id])

  useEffect(() => {
    if (!isAdmin) return undefined
    const controller = new AbortController()
    getUsers({ signal: controller.signal })
      .then((response) => setSupportStaff(response.data.filter((item) => item.role === 'SUPPORT_STAFF')))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') setError(getErrorMessage(requestError))
      })
    return () => controller.abort()
  }, [isAdmin])

  async function submitStatus(event) {
    event.preventDefault()
    setUpdatingStatus(true)
    setError('')
    try {
      await updateTicketStatus(id, newStatus)
      setTicket((current) => current ? { ...current, status: newStatus } : current)
      await loadTicket(undefined, false)
    } catch (requestError) {
      setNotFound(isNotFoundError(requestError))
      if (isNotFoundError(requestError)) setTicket(null)
      setError(isNotFoundError(requestError) ? 'Ticket not found.' : getErrorMessage(requestError))
    } finally {
      setUpdatingStatus(false)
    }
  }

  async function submitComment(event) {
    event.preventDefault()
    const trimmedText = comment.text.trim()
    const validationErrors = { text: trimmedText ? '' : 'Comment text is required.' }
    setCommentErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) return

    setSubmittingComment(true)
    setError('')
    try {
      await addTicketComment(id, { author: user.name, text: trimmedText })
      setComment((current) => ({ ...current, text: '' }))
      setCommentErrors({})
      await loadTicket(undefined, false)
    } catch (requestError) {
      setNotFound(isNotFoundError(requestError))
      if (isNotFoundError(requestError)) setTicket(null)
      setError(isNotFoundError(requestError) ? 'Ticket not found.' : getErrorMessage(requestError))
    } finally {
      setSubmittingComment(false)
    }
  }

  async function submitPriority(event) {
    event.preventDefault()
    setUpdatingPriority(true)
    setError('')
    try {
      await updateTicketPriority(id, newPriority)
      setTicket((current) => current ? { ...current, priority: newPriority } : current)
      await loadTicket(undefined, false)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setUpdatingPriority(false)
    }
  }

  async function submitVerifyPriority(event) {
    event.preventDefault()
    setVerifyingPriority(true)
    setError('')
    try {
      await verifyTicketPriority(id, newPriority)
      await loadTicket(undefined, false)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setVerifyingPriority(false)
    }
  }

  async function changeAssignee(event) {
    const nextAssigneeId = event.target.value
    setAssigneeId(nextAssigneeId)
    setAssigning(true)
    setError('')
    try {
      await assignTicket(id, nextAssigneeId || null)
      await loadTicket(undefined, false)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      setAssigneeId(ticket.assignedTo ? String(ticket.assignedTo) : '')
    } finally {
      setAssigning(false)
    }
  }

  if (loading || loadedId !== id) {
    return <section className="page-section"><div className="state-card" role="status">Loading ticket…</div></section>
  }

  if (notFound) {
    return (
      <section className="page-section">
        <Link className="back-link" to="/">← Back to tickets</Link>
        <div className="alert alert-error" role="alert">Ticket not found.</div>
        <div className="state-card">This ticket may have been removed or the link is incorrect.</div>
      </section>
    )
  }

  if (error && !ticket) {
    return (
      <section className="page-section">
        <Link className="back-link" to="/">← Back to tickets</Link>
        <div className="alert alert-error" role="alert">{error}</div>
        <div className="state-card">This ticket could not be loaded.</div>
      </section>
    )
  }

  if (!ticket) {
    return <section className="page-section"><div className="state-card">Ticket not found.</div></section>
  }

  const comments = Array.isArray(ticket.comments) ? ticket.comments : []

  return (
    <section className="page-section">
      <Link className="back-link" to="/">← Back to tickets</Link>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="detail-heading">
        <div>
          <p className="eyebrow">TICKET · #{String(ticket._id || ticket.id || id).slice(-6)}</p>
          <h1>{ticket.title || 'Untitled ticket'}</h1>
          <p className="page-description">
            Raised by {ticket.raisedBy || 'Unknown'} · {formatDate(ticket.createdAt || ticket.created_at)}
          </p>
          <p className="ticket-assignment">
            Requested priority: {ticket.requestedPriority || ticket.priority || 'Medium'} ·{' '}
            {ticket.priorityVerified
              ? `Approved priority: ${ticket.priority} (Verified)`
              : ticket.requestedPriority
                ? 'Priority Pending Verification'
                : 'Legacy ticket'}
          </p>
          <p className="ticket-assignment">
            SLA deadline:{' '}
            {ticket.priorityVerified === false && ticket.requestedPriority
              ? 'Pending Admin Verification'
              : ticket.slaDeadline
                ? formatDate(ticket.slaDeadline)
                : 'Not set'}
          </p>
          {ticket.assignedTo && <p className="ticket-assignment">Assigned to {supportStaff.find((item) => item._id === String(ticket.assignedTo))?.name || 'Support staff'}</p>}
        </div>
        <div className="detail-badges">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
          <SlaBadge ticket={ticket} />
        </div>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <article className="panel description-panel">
            <h2>Issue description</h2>
            <p className="preserve-lines">{ticket.description || 'No description provided.'}</p>
          </article>

          <section className="conversation-section">
            <div className="section-title">
              <div>
                <p className="eyebrow">DISCUSSION</p>
                <h2>Conversation</h2>
              </div>
              <span className="comment-count">{comments.length}</span>
            </div>
            {comments.length > 0 ? (
              <div className="comment-list">
                {comments.map((item, index) => (
                  <article className="comment panel" key={item._id || item.id || `${item.author}-${index}`}>
                    <div className="comment-avatar" aria-hidden="true">
                      {(item.author || '?').trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="comment-content">
                      <div className="comment-header">
                        <strong>{item.author || 'Unknown'}</strong>
                        <time>{formatDate(item.createdAt || item.created_at)}</time>
                      </div>
                      <p className="preserve-lines">{item.text || ''}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="state-card compact-state">No comments yet. Add a note to start the conversation.</div>
            )}

            <form className="panel comment-form" onSubmit={submitComment} noValidate>
              <h3>Add a comment</h3>
              <p className="field-hint">Commenting as {user.name}</p>
              <label className="field">
                <span>Comment</span>
                <textarea
                  required
                  rows={4}
                  name="text"
                  value={comment.text}
                  onChange={(event) => {
                    setComment((current) => ({ ...current, text: event.target.value }))
                    if (commentErrors.text) setCommentErrors({ text: '' })
                  }}
                  aria-invalid={Boolean(commentErrors.text)}
                  aria-describedby={commentErrors.text ? 'comment-text-error' : undefined}
                  placeholder="Write an update or ask a question…"
                />
                {commentErrors.text && <span className="field-error" id="comment-text-error">{commentErrors.text}</span>}
              </label>
              <div className="form-actions">
                <button className="button button-primary" type="submit" disabled={submittingComment}>
                  {submittingComment ? 'Posting…' : 'Post comment'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <aside className="detail-sidebar">
          {canManage && (
            <form className="panel status-panel" onSubmit={submitStatus}>
              <p className="eyebrow">TICKET STATUS</p>
              <label className="field">
                <span>Update status</span>
                <select value={newStatus} onChange={(event) => setNewStatus(event.target.value)}>
                  {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <button className="button button-secondary full-width" type="submit" disabled={updatingStatus || newStatus === ticket.status}>
                {updatingStatus ? 'Saving…' : 'Save status'}
              </button>
            </form>
          )}
          {isAdmin && !ticket.priorityVerified && (
            <form className="panel status-panel" onSubmit={submitVerifyPriority}>
              <p className="eyebrow">PRIORITY VERIFICATION</p>
              <p className="field-hint">
                Employee requested: <strong>{ticket.requestedPriority || ticket.priority || 'Medium'}</strong>
              </p>
              <label className="field">
                <span>Approved priority</span>
                <select value={newPriority} onChange={(event) => setNewPriority(event.target.value)}>
                  {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                </select>
              </label>
              <button className="button button-primary full-width" type="submit" disabled={verifyingPriority}>
                {verifyingPriority ? 'Verifying…' : 'Approve priority & activate SLA'}
              </button>
            </form>
          )}
          {isAdmin && ticket.priorityVerified && (
            <form className="panel status-panel" onSubmit={submitPriority}>
              <p className="eyebrow">TICKET PRIORITY</p>
              <label className="field">
                <span>Update priority</span>
                <select value={newPriority} onChange={(event) => setNewPriority(event.target.value)}>
                  {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                </select>
              </label>
              <button className="button button-secondary full-width" type="submit" disabled={updatingPriority || newPriority === ticket.priority}>
                {updatingPriority ? 'Saving…' : 'Save priority'}
              </button>
            </form>
          )}
          {isAdmin && (
            <div className="panel status-panel">
              <p className="eyebrow">ASSIGNMENT</p>
              <label className="field">
                <span>Support staff</span>
                <select value={assigneeId} onChange={changeAssignee} disabled={assigning}>
                  <option value="">Unassigned</option>
                  {supportStaff.map((staff) => <option key={staff._id} value={staff._id}>{staff.name}</option>)}
                </select>
              </label>
              {assigning && <span className="saving-label">Saving assignment…</span>}
            </div>
          )}
          <div className="sidebar-note">
            <span className="note-icon" aria-hidden="true">i</span>
            <p>Keep the requester updated by adding a note to the conversation.</p>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default TicketDetailsPage
