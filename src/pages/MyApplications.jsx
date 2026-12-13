
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function MyApplications() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const user = JSON.parse(
    localStorage.getItem('internhubUser') || 'null'
  )

  // FETCH STUDENT APPLICATIONS
  useEffect(() => {
    if (!user || !user.id) {
      navigate('/login')
      return
    }

    if (user.role !== 'student') {
      navigate(
        user.role === 'admin'
          ? '/admin-dashboard'
          : '/login'
      )
      return
    }

    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('internhubToken')

        if (!token) {
          throw new Error('Access denied. Please login again.')
        }

        const response = await fetch(
          `http://localhost:5000/api/applications/${user.id}`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        )

        const data = await response.json()

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('internhubUser')
          localStorage.removeItem('internhubToken')
          navigate('/login')
          return
        }

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to fetch applications.'
          )
        }

        setApplications(data.applications || [])

      } catch (error) {
        setMessage(error.message)

      } finally {
        setLoading(false)
      }
    }

    fetchApplications()

  }, [user?.id, user?.role, navigate])

  // APPLICATION STATUS COLOUR
  const getStatusClass = (status) => {
    if (status === 'Accepted') return 'bg-success'
    if (status === 'Rejected') return 'bg-danger'
    return 'bg-warning text-dark'
  }

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('internhubUser')
    localStorage.removeItem('internhubToken')
    navigate('/login')
  }

  return (
    <div className="internhub">

      {/* NAVIGATION */}

      <nav className="navbar bg-white shadow-sm px-4 py-3">

        <div className="container">

          <Link
            to="/"
            className="navbar-brand fw-bold fs-3 text-primary"
          >
            InternHub.
          </Link>

          <div className="d-flex gap-2">

            <Link
              to="/dashboard"
              className="btn btn-outline-primary"
            >
              Dashboard
            </Link>

            <button
              className="btn btn-outline-danger"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

        </div>

      </nav>

      {/* MAIN CONTENT */}

      <section className="container py-5">

        <h2 className="fw-bold text-primary mb-2">
          My Applications
        </h2>

        <p className="text-secondary mb-4">
          Track all your submitted internship applications.
        </p>

        {/* APPLICATION STATISTICS */}

        {!loading && (

          <div className="row g-4 mb-4">

            <div className="col-md-4">
              <div className="internship-card p-4">
                <h6 className="text-secondary">
                  Total Applications
                </h6>

                <h2 className="fw-bold text-primary">
                  {applications.length}
                </h2>
              </div>
            </div>

            <div className="col-md-4">
              <div className="internship-card p-4">
                <h6 className="text-secondary">
                  Pending
                </h6>

                <h2 className="fw-bold text-warning">
                  {applications.filter(
                    app => app.status === 'Pending'
                  ).length}
                </h2>
              </div>
            </div>

            <div className="col-md-4">
              <div className="internship-card p-4">
                <h6 className="text-secondary">
                  Accepted
                </h6>

                <h2 className="fw-bold text-success">
                  {applications.filter(
                    app => app.status === 'Accepted'
                  ).length}
                </h2>
              </div>
            </div>

          </div>

        )}

        {/* LOADING */}

        {loading && (
          <p className="text-primary">
            Loading your applications...
          </p>
        )}

        {/* ERROR MESSAGE */}

        {!loading && message && (
          <div className="alert alert-danger">
            {message}
          </div>
        )}

        {/* NO APPLICATIONS */}

        {!loading && !message && applications.length === 0 && (

          <div className="internship-card text-center py-5">

            <h4>No Applications Yet</h4>

            <p className="text-secondary">
              You haven't applied for any internships yet.
            </p>

            <Link
              to="/internships"
              className="btn btn-primary"
            >
              Explore Internships
            </Link>

          </div>

        )}

        {/* APPLICATION CARDS */}

        {!loading && applications.length > 0 && (

          <div className="row g-4">

            {applications.map((application) => (

              <div
                className="col-md-6"
                key={application._id}
              >

                <div className="internship-card p-4 h-100">

                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">

                    <span className="badge bg-primary">
                      Internship Application
                    </span>

                    <span
                      className={`badge ${getStatusClass(application.status)}`}
                    >
                      {application.status}
                    </span>

                  </div>

                  <h4 className="fw-bold text-primary">
                    {application.internshipTitle}
                  </h4>

                  <h6 className="fw-semibold">
                    {application.company}
                  </h6>

                  <hr />

                  <p>
                    <strong>Application Date:</strong>{' '}
                    {application.createdAt
                      ? new Date(
                          application.createdAt
                        ).toLocaleDateString()
                      : 'Not available'}
                  </p>

                  <p className="fw-semibold mb-2">
                    Cover Letter:
                  </p>

                  <p className="text-secondary">
                    {application.coverLetter}
                  </p>

                  <hr />

                  <p className="small text-secondary mb-0">
                    Application ID: {application._id}
                  </p>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* FOOTER */}

      <footer className="text-center py-4">

        <h5 className="fw-bold text-primary">
          InternHub.
        </h5>

        <p className="text-secondary mb-0">
          © 2026 InternHub. All rights reserved.
        </p>

      </footer>

    </div>
  )
}

export default MyApplications
