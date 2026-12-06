
import './login.css'

const API_URL = 'http://localhost:8080'

function Login() {
  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/oauth2/authorization/google`
  }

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
          <p>Sign in to your faculty account</p>

          <a
            href="http://localhost:8080/oauth2/authorization/google"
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
          Academic ERP · Faculty Portal
        </footer>
      </div>
    </div>
  )
}

export default Login
