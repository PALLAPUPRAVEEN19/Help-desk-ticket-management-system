import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createTicket } from '../services/ticketApi.js'
import { PRIORITIES } from '../utils/ticketConstants.js'
import { getErrorMessage } from '../utils/ticketUtils.js'
import { useAuth } from '../context/useAuth.js'

const initialForm = {
  title: '',
  description: '',
  raisedBy: '',
  priority: 'Medium',
}

function validateField(name, value) {
  const trimmedValue = value.trim()

  if (name === 'title') {
    if (!trimmedValue) return 'Title is required.'
    if (trimmedValue.length < 5) return 'Title must be at least 5 characters.'
    if (trimmedValue.length > 100) return 'Title must be no more than 100 characters.'
  }

  if (name === 'description') {
    if (!trimmedValue) return 'Description is required.'
    if (trimmedValue.length < 10) return 'Description must be at least 10 characters.'
  }

  if (name === 'raisedBy' && !trimmedValue) return 'Raised by is required.'
  if (name === 'priority' && !PRIORITIES.includes(value)) return 'Choose a valid priority.'
  return ''
}

function validateForm(values) {
  return Object.fromEntries(
    Object.keys(values).map((name) => [name, validateField(name, values[name])]),
  )
}

function NewTicketPage() {
  const { user } = useAuth()
  const [form, setForm] = useState(() => ({
    ...initialForm,
    raisedBy: user.name || user.email,
  }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [attemptedSubmit, setAttemptedSubmit] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const navigate = useNavigate()

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (attemptedSubmit || touched[name]) {
      setFieldErrors((current) => ({ ...current, [name]: validateField(name, value) }))
    }
    setServerError('')
  }

  function validateOnBlur(event) {
    const { name, value } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
    setFieldErrors((current) => ({ ...current, [name]: validateField(name, value) }))
  }

  async function submitTicket(event) {
    event.preventDefault()
    setAttemptedSubmit(true)
    const validationErrors = validateForm(form)
    setFieldErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) return

    setSubmitting(true)
    setServerError('')
    try {
      await createTicket({
        title: form.title.trim(),
        description: form.description.trim(),
        raisedBy: form.raisedBy.trim(),
        priority: form.priority,
      })
      navigate('/')
    } catch (requestError) {
      setServerError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  function fieldError(name) {
    return fieldErrors[name] ? <span className="field-error" id={`${name}-error`}>{fieldErrors[name]}</span> : null
  }

  return (
    <section className="page-section form-page">
      <Link className="back-link" to="/">← Back to tickets</Link>
      <div className="page-heading compact-heading">
        <div>
          <p className="eyebrow">SUPPORT CENTER</p>
          <h1>Create a ticket</h1>
          <p className="page-description">Tell us what you need help with.</p>
        </div>
      </div>

      <form className="panel ticket-form" onSubmit={submitTicket} noValidate>
        {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
        <label className="field">
          <span>Ticket title <span className="required">*</span></span>
          <input
            autoFocus
            required
            minLength={5}
            maxLength={100}
            name="title"
            value={form.title}
            onChange={updateField}
            onBlur={validateOnBlur}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'title-error' : undefined}
            placeholder="A short summary of the issue"
          />
          {fieldError('title')}
        </label>
        <label className="field">
          <span>Description <span className="required">*</span></span>
          <textarea
            required
            minLength={10}
            rows={6}
            name="description"
            value={form.description}
            onChange={updateField}
            onBlur={validateOnBlur}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? 'description-error' : undefined}
            placeholder="Include any details that will help us resolve this…"
          />
          {fieldError('description')}
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Raised by <span className="required">*</span></span>
            <input
              required
              name="raisedBy"
              value={form.raisedBy}
              readOnly
              aria-describedby="raisedBy-help"
            />
            <span className="field-hint" id="raisedBy-help">Set from your signed-in account.</span>
          </label>
          <label className="field">
            <span>Requested priority</span>
            <select
              required
              name="priority"
              value={form.priority}
              onChange={updateField}
              onBlur={validateOnBlur}
              aria-invalid={Boolean(fieldErrors.priority)}
              aria-describedby={fieldErrors.priority ? 'priority-error' : 'priority-help'}
            >
              {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
            <span className="field-hint" id="priority-help">An admin will verify priority before SLA starts.</span>
            {fieldError('priority')}
          </label>
        </div>
        <div className="form-actions">
          <Link className="button button-quiet" to="/">Cancel</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating ticket…' : 'Submit ticket'}
            {!submitting && <span aria-hidden="true">→</span>}
          </button>
        </div>
      </form>
    </section>
  )
}

export default NewTicketPage
