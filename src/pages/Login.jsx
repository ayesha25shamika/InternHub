
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../App.css'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!formData.email.trim() || !formData.password) {
      setMessage('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.')
      }

      if (!data.token) {
        throw new Error('Authentication token not received.')
      }

      localStorage.setItem(
        'internhubUser',
        JSON.stringify(data.user)
      )

      localStorage.setItem(
        'internhubToken',
        data.token
      )

      setMessage('Login successful!')

      if (data.user.role === 'admin') {
        navigate('/admin-dashboard')
      } else {
        navigate('/dashboard')
      }

    } catch (error) {
      setMessage(
        error.message || 'Unable to connect to the server.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="internhub login-page">

      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">
          <Link
            to="/"
            className="navbar-brand fw-bold fs-3 text-primary"
          >
            InternHub.
          </Link>

          <Link to="/register" className="btn btn-outline-primary">
            Register
          </Link>
        </div>
      </nav>

      <section className="login-section">
        <div className="container">
          <div className="row justify-content-center align-items-center">

            <div className="col-md-8 col-lg-5">

              <div className="login-card">

                <div className="login-icon">
                  <i className="bi bi-person-circle"></i>
                </div>

                <div className="text-center mb-4">
                  <span className="login-tag">
                    WELCOME TO INTERNHUB
                  </span>

                  <h2 className="fw-bold mt-3">
                    Welcome Back!
                  </h2>

                  <p className="text-secondary">
                    Sign in to continue your career journey.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Email Address
                    </label>

                    <div className="login-input-wrapper">
                      <i className="bi bi-envelope"></i>

                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        placeholder="Enter your registered email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Password
                    </label>

                    <div className="login-input-wrapper">
                      <i className="bi bi-lock"></i>

                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        className="form-control"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                        required
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <i className={
                          showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'
                        }></i>
                      </button>
                    </div>
                  </div>

                  {message && (
                    <div className="alert alert-info">
                      {message}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary login-button w-100"
                    disabled={loading}
                  >
                    {loading ? 'Logging in...' : 'Login to InternHub'}
                    {!loading && <i className="bi bi-arrow-right ms-2"></i>}
                  </button>

                </form>

                <div className="login-divider">
                  <span>OR</span>
                </div>

                <p className="text-center mb-0">
                  Don't have an account?{' '}
                  <Link
                    to="/register"
                    className="fw-semibold text-primary"
                  >
                    Create Account
                  </Link>
                </p>

              </div>

              <p className="text-center text-secondary mt-4 small">
                Your next opportunity starts here.
              </p>

            </div>
          </div>
        </div>
      </section>

      <footer className="text-center py-3">
        <p className="text-secondary mb-0">
          © 2026 InternHub. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default Login
