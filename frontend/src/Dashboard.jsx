import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'
import { apiFetch, logout } from './api'
import AdminDashboard from './AdminDashboard'
import FacultyDashboard from './FacultyDashboard'

// After Google login the backend redirects here. We ask the backend who the
// user is (/api/me) and show the dashboard for their role.
function Dashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch('/api/me')
      .then(setUser)
      .catch(error => {
        if (error.status === 401) {
          // Not logged in (or session expired): back to the login page
          navigate('/', {
            replace: true,
            state: { message: 'Please sign in to continue.' },
          })
        } else {
          setError(error.message)
        }
      })
      .finally(() => setLoading(false))
  }, [navigate])

  const renderContent = () => {
    if (loading) return <p>Loading...</p>

    if (error) return <p className="error">{error}</p>

    if (!user) return null

    if (user.role === 'ADMIN') return <AdminDashboard />

    if (user.role === 'FACULTY') return <FacultyDashboard />

    // Logged in with Google, but not an admin or a registered faculty member
    return (
      <div className="unauthorized-message">
        <h2>🚫 Unauthorized Access</h2>
        <p>
          The account <strong>{user.email}</strong> is not registered as a
          faculty member or an administrator.
        </p>
        <p>Please log out and sign in with an authorized account.</p>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Academic ERP</h1>

        {user && (
          <div className="header-user">
            <span className="header-user-name">{user.name || user.email}</span>
            <span className="role-badge">{user.role}</span>
            <button type="button" onClick={logout}>
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="dashboard">{renderContent()}</main>
    </div>
  )
}

export default Dashboard
