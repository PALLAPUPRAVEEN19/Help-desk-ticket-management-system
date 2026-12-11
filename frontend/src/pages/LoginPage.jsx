import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { getErrorMessage } from '../utils/ticketUtils.js'

function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await login(form)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-panel panel">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in</h1>
        <p className="page-description">Access your helpdesk workspace.</p>
        <form className="auth-form" onSubmit={submit}>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <label className="field">
            <span>Email</span>
            <input autoComplete="email" type="email" name="email" required value={form.email} onChange={updateField} />
          </label>
          <label className="field">
            <span>Password</span>
            <input autoComplete="current-password" type="password" name="password" required value={form.password} onChange={updateField} />
          </label>
          <button className="button button-primary full-width" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">New to the helpdesk? <Link to="/register">Create an employee account</Link></p>
      </div>
    </section>
  )
}

export default LoginPage
