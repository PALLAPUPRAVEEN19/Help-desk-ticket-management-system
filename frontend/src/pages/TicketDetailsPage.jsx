import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { addTicketComment, getTicket, updateTicketStatus } from '../services/ticketApi.js'
import { STATUSES } from '../utils/ticketConstants.js'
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
  const [ticket, setTicket] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [newStatus, setNewStatus] = useState('Open')
  const [comment, setComment] = useState({ author: '', text: '' })
  const [commentErrors, setCommentErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(false)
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
    const trimmedComment = {
      author: comment.author.trim(),
      text: comment.text.trim(),
    }
    const validationErrors = {
      author: trimmedComment.author ? '' : 'Author is required.',
      text: trimmedComment.text ? '' : 'Comment text is required.',
    }
    setCommentErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) return

    setSubmittingComment(true)
    setError('')
    try {
      await addTicketComment(id, trimmedComment)
      setTicket((current) => current ? {
        ...current,
        comments: [...(Array.isArray(current.comments) ? current.comments : []), trimmedComment],
      } : current)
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
        </div>
        <div className="detail-badges">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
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
              <label className="field">
                <span>Your name</span>
                <input
                  required
                  name="author"
                  value={comment.author}
                  onChange={(event) => {
                    setComment((current) => ({ ...current, author: event.target.value }))
                    if (commentErrors.author) setCommentErrors((current) => ({ ...current, author: '' }))
                  }}
                  aria-invalid={Boolean(commentErrors.author)}
                  aria-describedby={commentErrors.author ? 'comment-author-error' : undefined}
                  placeholder="Name"
                />
                {commentErrors.author && <span className="field-error" id="comment-author-error">{commentErrors.author}</span>}
              </label>
              <label className="field">
                <span>Comment</span>
                <textarea
                  required
                  rows={4}
                  name="text"
                  value={comment.text}
                  onChange={(event) => {
                    setComment((current) => ({ ...current, text: event.target.value }))
                    if (commentErrors.text) setCommentErrors((current) => ({ ...current, text: '' }))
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
