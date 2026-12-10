import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getErrorMessage } from '../utils/ticketUtils.js'

function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await register({ name: form.name, email: form.email, password: form.password })
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel panel">
        <p className="eyebrow">EMPLOYEE ACCESS</p>
        <h1>Create an account</h1>
        <p className="page-description">Register to create and track your support tickets.</p>
        <form className="auth-form" onSubmit={submit}>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label className="field">
            <span>Name</span>
            <input autoComplete="name" name="name" required maxLength={120} value={form.name} onChange={updateField} />
          </label>
          <label className="field">
            <span>Email</span>
            <input autoComplete="email" type="email" name="email" required maxLength={254} value={form.email} onChange={updateField} />
          </label>
          <label className="field">
            <span>Password <small>(at least 8 characters)</small></span>
            <input autoComplete="new-password" type="password" name="password" required minLength={8} maxLength={72} value={form.password} onChange={updateField} />
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input autoComplete="new-password" type="password" name="confirmPassword" required minLength={8} maxLength={72} value={form.confirmPassword} onChange={updateField} />
          </label>
          <button className="button button-primary full-width" type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create employee account'}
          </button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
      </div>
    </section>
  )
}

export default RegisterPage
