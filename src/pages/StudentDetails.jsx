
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

function StudentDetails() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [student, setStudent] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [resumeLoading, setResumeLoading] = useState(false)
  const [resumeMessage, setResumeMessage] = useState('')

  const user = JSON.parse(
    localStorage.getItem('internhubUser') || 'null'
  )

  const token = localStorage.getItem('internhubToken')

  // FETCH STUDENT DETAILS
  useEffect(() => {
    if (!user || user.role !== 'admin' || !token) {
      localStorage.removeItem('internhubUser')
      localStorage.removeItem('internhubToken')
      navigate('/login')
      return
    }

    const fetchDetails = async () => {
      try {
        const authHeaders = {
          Authorization: `Bearer ${token}`
        }

        const [studentResponse, applicationResponse] =
          await Promise.all([
            fetch('http://localhost:5000/api/admin/users', {
              headers: authHeaders
            }),

            fetch(
              `http://localhost:5000/api/applications/${id}`,
              {
                headers: authHeaders
              }
            )
          ])

        const studentData = await studentResponse.json()
        const applicationData = await applicationResponse.json()

        if (
          studentResponse.status === 401 ||
          studentResponse.status === 403
        ) {
          localStorage.removeItem('internhubUser')
          localStorage.removeItem('internhubToken')
          navigate('/login')
          return
        }

        if (!studentResponse.ok) {
          throw new Error(
            studentData.message || 'Unable to fetch student details.'
          )
        }

        if (!applicationResponse.ok) {
          throw new Error(
            applicationData.message || 'Unable to fetch applications.'
          )
        }

        const selectedStudent = (
          studentData.students || []
        ).find(
          item => String(item._id) === String(id)
        )

        if (!selectedStudent) {
          throw new Error('Student record not found.')
        }

        setStudent(selectedStudent)
        setApplications(applicationData.applications || [])

      } catch (error) {
        setMessage(error.message)

      } finally {
        setLoading(false)
      }
    }

    fetchDetails()

  }, [id, user?.role, token, navigate])

  // APPLICATION STATISTICS
  const acceptedCount = applications.filter(
    app => app.status === 'Accepted'
  ).length

  const pendingCount = applications.filter(
    app => app.status === 'Pending'
  ).length

  const rejectedCount = applications.filter(
    app => app.status === 'Rejected'
  ).length

  // STATUS BADGE
  const getStatusClass = (status) => {
    if (status === 'Accepted') return 'bg-success'
    if (status === 'Rejected') return 'bg-danger'
    return 'bg-warning text-dark'
  }

  // VIEW STUDENT RESUME
  const handleViewResume = async () => {
    setResumeLoading(true)
    setResumeMessage('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}/resume`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        const data = await response.json()

        setResumeMessage(
          data.message || 'Unable to open resume.'
        )
        return
      }

      const blob = await response.blob()

      const resumeUrl = URL.createObjectURL(blob)

      const newWindow = window.open(resumeUrl, '_blank')

      if (!newWindow) {
        URL.revokeObjectURL(resumeUrl)
        setResumeMessage(
          'Please allow pop-ups to view the resume.'
        )
        return
      }

      // Release the temporary URL when the PDF window is closed
      const cleanup = () => {
        URL.revokeObjectURL(resumeUrl)
      }

      newWindow.addEventListener('pagehide', cleanup, {
        once: true
      })

    } catch (error) {
      console.error('Resume viewing error:', error)

      setResumeMessage(
        'Unable to connect to the server.'
      )

    } finally {
      setResumeLoading(false)
    }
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
              to="/admin-dashboard"
              className="btn btn-outline-primary"
            >
              Dashboard
            </Link>

            <Link
              to="/admin-students"
              className="btn btn-outline-primary"
            >
              All Students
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

        {/* LOADING */}
        {loading && (
          <p className="text-primary">
            Loading student details...
          </p>
        )}

        {/* ERROR */}
        {!loading && message && (
          <div className="alert alert-danger">
            {message}
          </div>
        )}

        {!loading && student && (

          <>

            {/* STUDENT PROFILE */}
            <div className="mb-4">

              <h2 className="fw-bold text-primary">
                Student Details
              </h2>

              <p className="text-secondary">
                Complete academic information and application history.
              </p>

            </div>

            <div className="internship-card p-4 mb-4">

              <h4 className="fw-bold mb-3">
                {student.name}
              </h4>

              <div className="row g-3">

                <div className="col-md-6">
                  <p>
                    <strong>Email:</strong> {student.email}
                  </p>
                </div>

                <div className="col-md-6">
                  <p>
                    <strong>College:</strong> {student.college}
                  </p>
                </div>

                <div className="col-md-6">
                  <p>
                    <strong>Department:</strong> {student.department}
                  </p>
                </div>

                <div className="col-md-6">
                  <p>
                    <strong>Year:</strong> {student.year}
                  </p>
                </div>

                <div className="col-md-6">
                  <p>
                    <strong>Account Type:</strong> Student
                  </p>
                </div>

                <div className="col-md-6">
                  <p>
                    <strong>Registered On:</strong>{' '}
                    {student.createdAt
                      ? new Date(student.createdAt).toLocaleDateString()
                      : 'Not available'}
                  </p>
                </div>

              </div>

              <hr className="my-4" />

              {/* STUDENT RESUME */}
              <h4 className="fw-bold mb-3">
                Student Resume
              </h4>

              {student.resume?.path ? (

                <>
                  <p className="text-success fw-semibold">
                    <i className="bi bi-file-earmark-pdf me-2"></i>
                    Resume uploaded
                  </p>

                  <p className="text-secondary">
                    File: {student.resume.filename}
                  </p>

                  {student.resume.uploadedAt && (
                    <p className="text-secondary">
                      Uploaded on:{' '}
                      {new Date(
                        student.resume.uploadedAt
                      ).toLocaleDateString()}
                    </p>
                  )}

                  <button
                    className="btn btn-primary"
                    onClick={handleViewResume}
                    disabled={resumeLoading}
                  >
                    {resumeLoading
                      ? 'Opening Resume...'
                      : 'View Resume'}
                  </button>

                </>

              ) : (

                <p className="text-secondary mb-0">
                  This student has not uploaded a resume yet.
                </p>

              )}

              {resumeMessage && (
                <div className="alert alert-danger mt-3 mb-0">
                  {resumeMessage}
                </div>
              )}

            </div>

            {/* APPLICATION STATISTICS */}
            <h4 className="fw-bold mb-3">
              Application Overview
            </h4>

            <div className="row g-3 mb-5">

              <div className="col-md-3">
                <div className="internship-card p-4 text-center h-100">
                  <h6 className="text-secondary">
                    Total Applications
                  </h6>
                  <h2 className="fw-bold text-primary">
                    {applications.length}
                  </h2>
                </div>
              </div>

              <div className="col-md-3">
                <div className="internship-card p-4 text-center h-100">
                  <h6 className="text-secondary">
                    Accepted
                  </h6>
                  <h2 className="fw-bold text-success">
                    {acceptedCount}
                  </h2>
                </div>
              </div>

              <div className="col-md-3">
                <div className="internship-card p-4 text-center h-100">
                  <h6 className="text-secondary">
                    Pending
                  </h6>
                  <h2 className="fw-bold text-warning">
                    {pendingCount}
                  </h2>
                </div>
              </div>

              <div className="col-md-3">
                <div className="internship-card p-4 text-center h-100">
                  <h6 className="text-secondary">
                    Rejected
                  </h6>
                  <h2 className="fw-bold text-danger">
                    {rejectedCount}
                  </h2>
                </div>
              </div>

            </div>

            {/* APPLICATION HISTORY */}
            <h4 className="fw-bold mb-4">
              Internship Application History
            </h4>

            {applications.length === 0 && (
              <div className="alert alert-info">
                This student has not submitted any internship applications.
              </div>
            )}

            {applications.length > 0 && (

              <div className="row g-4">

                {applications.map(application => (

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

                      <h5 className="fw-bold text-primary">
                        {application.internshipTitle}
                      </h5>

                      <p>
                        <strong>Company:</strong>{' '}
                        {application.company}
                      </p>

                      <hr />

                      <h6 className="fw-bold">
                        Cover Letter
                      </h6>

                      <p className="text-secondary">
                        {application.coverLetter}
                      </p>

                      <hr />

                      <p className="small text-secondary mb-0">
                        Applied on:{' '}
                        {application.createdAt
                          ? new Date(application.createdAt).toLocaleDateString()
                          : 'Not available'}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </>

        )}

      </section>

    </div>
  )
}

export default StudentDetails
