
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function AdminDashboard() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')

  const user = JSON.parse(
    localStorage.getItem('internhubUser') || 'null'
  )

  // FETCH APPLICATIONS
  useEffect(() => {
    const token = localStorage.getItem('internhubToken')

    if (!user || user.role !== 'admin' || !token) {
      localStorage.removeItem('internhubUser')
      localStorage.removeItem('internhubToken')
      navigate('/login')
      return
    }

    const fetchApplications = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/admin/applications',
          {
            headers: {
              Authorization: `Bearer ${token}`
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

  // UPDATE APPLICATION STATUS
  const updateStatus = async (applicationId, newStatus) => {
    try {
      const token = localStorage.getItem('internhubToken')

      setUpdatingId(applicationId)
      setMessage('')

      const response = await fetch(
        `http://localhost:5000/api/admin/applications/${applicationId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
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
          data.message || 'Status update failed.'
        )
      }

      setApplications(previousApplications =>
        previousApplications.map(application =>
          application._id === applicationId
            ? {
                ...application,
                status: data.application.status
              }
            : application
        )
      )

      setMessage(data.message)

    } catch (error) {
      setMessage(error.message)

    } finally {
      setUpdatingId(null)
    }
  }

  // APPLICATION STATISTICS
  const totalApplications = applications.length

  const pendingApplications = applications.filter(
    app => app.status === 'Pending'
  ).length

  const acceptedApplications = applications.filter(
    app => app.status === 'Accepted'
  ).length

  const rejectedApplications = applications.filter(
    app => app.status === 'Rejected'
  ).length

  // SEARCH AND FILTER
  const filteredApplications = applications.filter(application => {
    const search = searchTerm.trim().toLowerCase()
    const student = application.student || {}

    const searchableValues = [
      application.internshipTitle,
      application.company,
      student.name,
      student.email,
      student.college,
      student.department
    ]

    const matchesSearch = searchableValues.some(value =>
      String(value || '').toLowerCase().includes(search)
    )

    const matchesStatus =
      selectedStatus === 'All' ||
      application.status === selectedStatus

    return matchesSearch && matchesStatus
  })

  // STATUS BADGE COLOUR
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
    to="/admin-internships"
    className="btn btn-outline-primary"
  >
    Manage Internships
  </Link>

  <Link
    to="/admin-students"
    className="btn btn-outline-primary"
  >
    Manage Students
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

      <section className="container py-5">

        {/* WELCOME */}
        <div className="text-center mb-5">

          <h2 className="fw-bold text-primary mb-2">
            Admin Dashboard
          </h2>

          <p className="text-secondary">
            Welcome, {user?.name || 'Admin'}!
            Manage and monitor student internship applications.
          </p>

        </div>

        {/* APPLICATION STATISTICS */}
        <div className="row g-4 mb-5">

          <div className="col-md-3">
            <div className="internship-card p-4 text-center h-100">
              <h6 className="text-secondary">
                Total Applications
              </h6>
              <h2 className="fw-bold text-primary">
                {totalApplications}
              </h2>
            </div>
          </div>

          <div className="col-md-3">
            <div className="internship-card p-4 text-center h-100">
              <h6 className="text-secondary">
                Pending Applications
              </h6>
              <h2 className="fw-bold text-warning">
                {pendingApplications}
              </h2>
            </div>
          </div>

          <div className="col-md-3">
            <div className="internship-card p-4 text-center h-100">
              <h6 className="text-secondary">
                Accepted Applications
              </h6>
              <h2 className="fw-bold text-success">
                {acceptedApplications}
              </h2>
            </div>
          </div>

          <div className="col-md-3">
            <div className="internship-card p-4 text-center h-100">
              <h6 className="text-secondary">
                Rejected Applications
              </h6>
              <h2 className="fw-bold text-danger">
                {rejectedApplications}
              </h2>
            </div>
          </div>

        </div>

        {/* APPLICATION SEARCH AND FILTER */}
        <h4 className="fw-bold mb-4">
          All Applications
        </h4>

        <div className="internship-card p-4 mb-4">

          <div className="row g-3">

            <div className="col-md-8">

              <label className="form-label fw-semibold">
                Search Applications
              </label>

              <input
                type="text"
                className="form-control p-3"
                placeholder="Search by student, email, company or internship..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>

            <div className="col-md-4">

              <label className="form-label fw-semibold">
                Filter by Status
              </label>

              <select
                className="form-select p-3"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Applications</option>
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>

            </div>

          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">

            <p className="text-secondary mb-0">
              Showing {filteredApplications.length} of {totalApplications} applications
            </p>

            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setSearchTerm('')
                setSelectedStatus('All')
              }}
            >
              Clear Filters
            </button>

          </div>

        </div>

        {/* LOADING */}
        {loading && (
          <p className="text-primary">
            Loading applications...
          </p>
        )}

        {/* MESSAGE */}
        {!loading && message && (
          <div className="alert alert-info">
            {message}
          </div>
        )}

        {/* EMPTY APPLICATION LIST */}
        {!loading &&
          applications.length === 0 &&
          !message && (
            <div className="alert alert-info">
              No applications have been submitted yet.
            </div>
          )
        }

        {/* NO SEARCH RESULTS */}
        {!loading &&
          applications.length > 0 &&
          filteredApplications.length === 0 && (
            <div className="alert alert-info">
              No matching applications found.
            </div>
          )
        }

        {/* APPLICATION CARDS */}
        {!loading && filteredApplications.length > 0 && (

          <div className="row g-4">

            {filteredApplications.map(application => (

              <div
                className="col-md-6"
                key={application._id}
              >

                <div className="internship-card p-4 h-100">

                  <div className="d-flex justify-content-between align-items-center mb-3">

                    <span className="badge bg-primary">
                      Internship Application
                    </span>

                    <span className={`badge ${getStatusClass(application.status)}`}>
                      {application.status}
                    </span>

                  </div>

                  {/* INTERNSHIP DETAILS */}
                  <h5 className="fw-bold text-primary">
                    {application.internshipTitle}
                  </h5>

                  <p>
                    <strong>Company:</strong>{' '}
                    {application.company}
                  </p>

                  <hr />

                  {/* STUDENT DETAILS */}
                  <h6 className="fw-bold">
                    Student Details
                  </h6>

                  <p>
                    <strong>Name:</strong>{' '}
                    {application.student?.name || 'Unknown'}
                  </p>

                  <p>
                    <strong>Email:</strong>{' '}
                    {application.student?.email || 'Unknown'}
                  </p>

                  <p>
                    <strong>College:</strong>{' '}
                    {application.student?.college || 'Unknown'}
                  </p>

                  <p>
                    <strong>Department:</strong>{' '}
                    {application.student?.department || 'Unknown'}
                  </p>

                  <p>
                    <strong>Year:</strong>{' '}
                    {application.student?.year || 'Unknown'}
                  </p>

                  <hr />

                  {/* COVER LETTER */}
                  <p className="fw-bold mb-2">
                    Cover Letter
                  </p>

                  <p className="text-secondary">
                    {application.coverLetter}
                  </p>

                  {/* APPLICATION DATE */}
                  <p className="small text-secondary">
                    Applied on:{' '}
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>

                  <hr />

                  {/* UPDATE STATUS */}
                  <h6 className="fw-bold mb-3">
                    Update Application Status
                  </h6>

                  <div className="d-flex gap-2">

                    <button
                      className="btn btn-success"
                      disabled={
                        updatingId === application._id ||
                        application.status === 'Accepted'
                      }
                      onClick={() =>
                        updateStatus(application._id, 'Accepted')
                      }
                    >
                      {updatingId === application._id
                        ? 'Updating...'
                        : 'Accept'}
                    </button>

                    <button
                      className="btn btn-danger"
                      disabled={
                        updatingId === application._id ||
                        application.status === 'Rejected'
                      }
                      onClick={() =>
                        updateStatus(application._id, 'Rejected')
                      }
                    >
                      {updatingId === application._id
                        ? 'Updating...'
                        : 'Reject'}
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  )
}

export default AdminDashboard
