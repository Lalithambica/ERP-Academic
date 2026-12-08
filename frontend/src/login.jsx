
import { useLocation, useSearchParams } from 'react-router-dom'
import './login.css'
import { API_URL } from './api'

function Login() {
  const [searchParams] = useSearchParams()
  const location = useLocation()

  // ?loginError=true comes from the backend when Google login fails or is
  // cancelled; state.message comes from the dashboard when not logged in
  const message = searchParams.get('loginError')
    ? 'Google sign-in failed or was cancelled. Please try again.'
    : location.state?.message

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-icon">🎓</div>

        <h1>Academic ERP</h1>
        <p className="login-subtitle">
          Your academic workspace, all in one place.
        </p>

        <div className="login-form">
          <h2>Welcome Back</h2>
          <p>Sign in with your faculty or admin account</p>

          {message && <div className="login-error">{message}</div>}

          <a
            href={`${API_URL}/oauth2/authorization/google`}
            className="google-login-button"
          >
            <span className="google-logo">G</span>
            <span>Continue with Google</span>
          </a>

          <small>
            Secure authentication powered by Google
          </small>
        </div>

        <footer>
          Academic ERP · Faculty &amp; Admin Portal
        </footer>
      </div>
    </div>
  )
}

export default Login
