
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    department: '',
    year: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword ||
      !formData.college.trim() ||
      !formData.department ||
      !formData.year
    ) {
      setMessage('Please fill in all fields.')
      return
    }

    if (formData.password.length < 6) {
      setMessage('Password must contain at least 6 characters.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      setMessage(data.message)

      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        college: '',
        department: '',
        year: ''
      })

    } catch (error) {
      setMessage(
        error.message || 'Unable to connect to the server.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="internhub register-page">

      {/* NAVIGATION */}

     <nav className="navbar bg-white shadow-sm px-4 py-3">
  <div className="container">

    <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
      InternHub.
    </Link>

    <div className="d-flex align-items-center gap-3">

      <Link to="/" className="text-primary text-decoration-none fw-semibold">
        <i className="bi bi-house-door me-1"></i>
        Home
      </Link>

      <Link to="/login" className="btn btn-outline-primary">
        Login
      </Link>

    </div>

  </div>
</nav>

      {/* REGISTRATION SECTION */}

      <section className="register-section">

        <div className="container">

          <div className="register-card">

            {/* HEADING */}

            <div className="text-center mb-4">

              <div className="register-icon">
                <i className="bi bi-person-plus"></i>
              </div>

              <span className="register-tag">
                JOIN INTERNHUB
              </span>

              <h2 className="fw-bold mt-3">
                Create Your Account
              </h2>

              <p className="text-secondary">
                Build your profile and discover exciting internship opportunities.
              </p>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="row g-3">

                {/* NAME */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    className="form-control register-input"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>

                {/* EMAIL */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control register-input"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>

                {/* PASSWORD */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Password
                  </label>

                  <div className="register-password-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      className="form-control register-input"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="register-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <i className={
                        showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'
                      }></i>
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Confirm Password
                  </label>

                  <div className="register-password-wrapper">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      className="form-control register-input"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="register-password-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      <i className={
                        showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'
                      }></i>
                    </button>
                  </div>
                </div>

                {/* COLLEGE */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    College Name
                  </label>

                  <input
                    type="text"
                    name="college"
                    className="form-control register-input"
                    placeholder="Enter your college name"
                    value={formData.college}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* DEPARTMENT */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Department
                  </label>

                  <select
                    name="department"
                    className="form-select register-input"
                    value={formData.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="CSE">Computer Science</option>
                    <option value="ECE">Electronics and Communication</option>
                    <option value="EEE">Electrical and Electronics</option>
                    <option value="IT">Information Technology</option>
                    <option value="Mechanical">Mechanical Engineering</option>
                    <option value="Civil">Civil Engineering</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* YEAR */}

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Year of Study
                  </label>

                  <select
                    name="year"
                    className="form-select register-input"
                    value={formData.year}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="1">First Year</option>
                    <option value="2">Second Year</option>
                    <option value="3">Third Year</option>
                    <option value="4">Fourth Year</option>
                  </select>
                </div>

              </div>

              {/* MESSAGE */}

              {message && (
                <div className="alert alert-info mt-4">
                  {message}
                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                className="btn btn-primary register-button w-100 mt-4"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
                {!loading && <i className="bi bi-arrow-right ms-2"></i>}
              </button>

            </form>

            <div className="register-divider">
              <span>OR</span>
            </div>

            <p className="text-center mb-0">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold text-primary">
                Login
              </Link>
            </p>

          </div>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="text-center py-3">
        <p className="text-secondary mb-0">
          © 2026 InternHub. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default Register
