import { useEffect, useState } from 'react'
import { getUsers, updateUserRole } from '../services/userApi.js'
import { getErrorMessage, formatDate } from '../utils/ticketUtils.js'
import { useAuth } from '../context/useAuth.js'

const ROLES = ['EMPLOYEE', 'SUPPORT_STAFF', 'ADMIN']

function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState('')

  useEffect(() => {
    let active = true
    async function loadUsers() {
      try {
        const response = await getUsers()
        if (active) setUsers(response.data)
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadUsers()
    return () => { active = false }
  }, [])

  async function changeRole(id, role) {
    setSavingId(id)
    setError('')
    try {
      const response = await updateUserRole(id, role)
      setUsers((current) => current.map((item) => item._id === id ? response.data.user : item))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSavingId('')
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>Users and roles</h1>
          <p className="page-description">Manage access to the helpdesk workspace.</p>
        </div>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading ? (
        <div className="state-card" role="status">Loading users…</div>
      ) : users.length === 0 ? (
        <div className="state-card">No users found.</div>
      ) : (
        <div className="panel users-table-wrap">
          <table className="users-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}{item._id === currentUser._id && <span className="you-tag">You</span>}</td>
                  <td>{item.email}</td>
                  <td>
                    <label className="sr-only" htmlFor={`role-${item._id}`}>Role for {item.email}</label>
                    <select
                      id={`role-${item._id}`}
                      value={item.role}
                      disabled={savingId === item._id || item._id === currentUser._id}
                      onChange={(event) => changeRole(item._id, event.target.value)}
                    >
                      {ROLES.map((role) => <option key={role} value={role}>{role.replace('_', ' ')}</option>)}
                    </select>
                    {savingId === item._id && <span className="saving-label">Saving…</span>}
                  </td>
                  <td>{formatDate(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default AdminUsersPage
