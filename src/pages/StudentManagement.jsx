
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function StudentManagement() {
  const navigate = useNavigate()

  const [students, setStudents] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const studentsPerPage = 5

  const user = JSON.parse(
    localStorage.getItem('internhubUser') || 'null'
  )

  // FETCH STUDENTS AND APPLICATIONS
  useEffect(() => {
    const token = localStorage.getItem('internhubToken')

    if (!user || user.role !== 'admin' || !token) {
      localStorage.removeItem('internhubUser')
      localStorage.removeItem('internhubToken')
      navigate('/login')
      return
    }

    const fetchData = async () => {
      try {
        const authHeaders = {
          Authorization: `Bearer ${token}`
        }

        const [studentResponse, applicationResponse] =
          await Promise.all([
            fetch('http://localhost:5000/api/admin/users', {
              headers: authHeaders
            }),

            fetch('http://localhost:5000/api/admin/applications', {
              headers: authHeaders
            })
          ])

        const studentData = await studentResponse.json()
        const applicationData = await applicationResponse.json()

        if (
          studentResponse.status === 401 ||
          studentResponse.status === 403 ||
          applicationResponse.status === 401 ||
          applicationResponse.status === 403
        ) {
          localStorage.removeItem('internhubUser')
          localStorage.removeItem('internhubToken')
          navigate('/login')
          return
        }

        if (!studentResponse.ok) {
          throw new Error(
            studentData.message || 'Unable to fetch students.'
          )
        }

        if (!applicationResponse.ok) {
          throw new Error(
            applicationData.message || 'Unable to fetch applications.'
          )
        }

        setStudents(studentData.students || [])
        setApplications(applicationData.applications || [])

      } catch (error) {
        setMessage(error.message)

      } finally {
        setLoading(false)
      }
    }

    fetchData()

  }, [user?.id, user?.role, navigate])

  // GET APPLICATIONS OF A PARTICULAR STUDENT
  const getStudentApplications = (studentId) => {
    return applications.filter(application =>
      String(application.student?._id) === String(studentId)
    )
  }

  // SEARCH STUDENTS
  const filteredStudents = students.filter(student => {
    const search = searchTerm.trim().toLowerCase()

    const searchableValues = [
      student.name,
      student.email,
      student.college,
      student.department,
      student.year
    ]

    return searchableValues.some(value =>
      String(value || '').toLowerCase().includes(search)
    )
  })

  // PAGINATION
  const totalPages = Math.ceil(
    filteredStudents.length / studentsPerPage
  )

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  )

  const indexOfFirstStudent =
    (safeCurrentPage - 1) * studentsPerPage

  const currentStudents = filteredStudents.slice(
    indexOfFirstStudent,
    indexOfFirstStudent + studentsPerPage
  )

  // STATISTICS
  const totalStudents = students.length

  const totalDepartments = new Set(
    students
      .map(student => student.department)
      .filter(Boolean)
  ).size

  const totalApplications = applications.length

  // CSV ESCAPING
  const escapeCSV = (value) => {
    return `"${String(value ?? '').replace(/"/g, '""')}"`
  }

  // EXPORT CSV
  const exportCSV = () => {
    if (filteredStudents.length === 0) return

    const headers = [
      'S.No.',
      'Student Name',
      'Email',
      'College',
      'Department',
      'Year',
      'Total Applications',
      'Accepted',
      'Pending',
      'Rejected'
    ]

    const rows = filteredStudents.map((student, index) => {
      const studentApplications =
        getStudentApplications(student._id)

      const accepted = studentApplications.filter(
        app => app.status === 'Accepted'
      ).length

      const pending = studentApplications.filter(
        app => app.status === 'Pending'
      ).length

      const rejected = studentApplications.filter(
        app => app.status === 'Rejected'
      ).length

      return [
        index + 1,
        student.name,
        student.email,
        student.college,
        student.department,
        student.year,
        studentApplications.length,
        accepted,
        pending,
        rejected
      ]
    })

    const csvContent = '\uFEFF' + [
      headers.map(escapeCSV).join(','),
      ...rows.map(row =>
        row.map(escapeCSV).join(',')
      )
    ].join('\r\n')

    const blob = new Blob(
      [csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'internhub-students.csv'

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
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

            <button
              className="btn btn-outline-danger"
              onClick={handleLogout}
            >
              Logout
            </button>

          </div>

        </div>
      </nav>

      {/* STUDENT MANAGEMENT */}
      <section className="container py-5">

        <div className="mb-4">

          <h2 className="fw-bold text-primary">
            Student Management
          </h2>

          <p className="text-secondary">
            View registered students and monitor their internship applications.
          </p>

          <p className="text-secondary">
            Welcome, {user?.name || 'Admin'}!
          </p>

        </div>

        {/* STATISTICS */}
        <div className="row g-4 mb-4">

          <div className="col-md-4">
            <div className="internship-card p-4 h-100">
              <h6 className="text-secondary">
                Total Registered Students
              </h6>
              <h2 className="fw-bold text-primary">
                {totalStudents}
              </h2>
            </div>
          </div>

          <div className="col-md-4">
            <div className="internship-card p-4 h-100">
              <h6 className="text-secondary">
                Students Displayed
              </h6>
              <h2 className="fw-bold text-success">
                {filteredStudents.length}
              </h2>
            </div>
          </div>

          <div className="col-md-4">
            <div className="internship-card p-4 h-100">
              <h6 className="text-secondary">
                Departments Represented
              </h6>
              <h2 className="fw-bold text-info">
                {totalDepartments}
              </h2>
            </div>
          </div>

        </div>

        {/* APPLICATION OVERVIEW */}
        <div className="internship-card p-4 mb-4">

          <h5 className="fw-bold mb-2">
            Application Overview
          </h5>

          <p className="text-secondary mb-0">
            Total internship applications submitted:

            <strong className="text-primary ms-2">
              {totalApplications}
            </strong>
          </p>

        </div>

        {/* SEARCH AND CSV EXPORT */}
        <div className="internship-card p-4 mb-4">

          <div className="row g-3 align-items-end">

            <div className="col-md-8">

              <label className="form-label fw-semibold">
                Search Students
              </label>

              <input
                type="text"
                className="form-control p-3"
                placeholder="Search by name, email, college or department..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />

            </div>

            <div className="col-md-4">

              <button
                className="btn btn-success w-100 p-3"
                onClick={exportCSV}
                disabled={loading || filteredStudents.length === 0}
              >
                Export Students CSV
              </button>

            </div>

          </div>

          <div className="d-flex justify-content-between align-items-center mt-3">

            <span className="text-secondary">
              Showing {filteredStudents.length} of {totalStudents} students
            </span>

            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setSearchTerm('')
                setCurrentPage(1)
              }}
            >
              Clear Search
            </button>

          </div>

        </div>

        {/* LOADING */}
        {loading && (
          <p className="text-primary">
            Loading student records...
          </p>
        )}

        {/* ERROR */}
        {!loading && message && (
          <div className="alert alert-danger">
            {message}
          </div>
        )}

        {/* EMPTY DATA */}
        {!loading && students.length === 0 && !message && (
          <div className="alert alert-info">
            No registered students found.
          </div>
        )}

        {/* NO SEARCH RESULTS */}
        {!loading &&
          students.length > 0 &&
          filteredStudents.length === 0 && (
            <div className="alert alert-info">
              No students match your search.
            </div>
          )
        }

        {/* STUDENTS TABLE */}
        {!loading && currentStudents.length > 0 && (

          <div className="internship-card p-4">

            <h4 className="fw-bold mb-4">
              Registered Students
            </h4>

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead className="table-light">
                  <tr>
                    <th>S.No.</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>College</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Applications</th>
                    <th>Accepted</th>
                    <th>Pending</th>
                    <th>Rejected</th>
                    <th>Role</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {currentStudents.map((student, index) => {

                    const studentApplications =
                      getStudentApplications(student._id)

                    const acceptedCount =
                      studentApplications.filter(
                        app => app.status === 'Accepted'
                      ).length

                    const pendingCount =
                      studentApplications.filter(
                        app => app.status === 'Pending'
                      ).length

                    const rejectedCount =
                      studentApplications.filter(
                        app => app.status === 'Rejected'
                      ).length

                    return (
                      <tr key={student._id}>

                        <td>
                          {indexOfFirstStudent + index + 1}
                        </td>

                        <td className="fw-semibold">
                          {student.name}
                        </td>

                        <td>
                          {student.email}
                        </td>

                        <td>
                          {student.college}
                        </td>

                        <td>
                          {student.department}
                        </td>

                        <td>
                          {student.year}
                        </td>

                        <td className="fw-bold text-primary">
                          {studentApplications.length}
                        </td>

                        <td className="fw-semibold text-success">
                          {acceptedCount}
                        </td>

                        <td className="fw-semibold text-warning">
                          {pendingCount}
                        </td>

                        <td className="fw-semibold text-danger">
                          {rejectedCount}
                        </td>

                        <td>
                          <span className="badge bg-success">
                            Student
                          </span>
                        </td>

                        <td>
                          <Link
                            to={`/admin-students/${student._id}`}
                            className="btn btn-outline-primary btn-sm"
                          >
                            View Details
                          </Link>
                        </td>

                      </tr>
                    )
                  })}

                </tbody>

              </table>

            </div>

            {/* PAGINATION */}
            <div className="d-flex justify-content-between align-items-center mt-4">

              <span className="text-secondary small">
                Page {safeCurrentPage} of {Math.max(totalPages, 1)}
              </span>

              <div className="d-flex gap-2">

                <button
                  className="btn btn-outline-primary"
                  disabled={safeCurrentPage <= 1}
                  onClick={() => setCurrentPage(page => page - 1)}
                >
                  Previous
                </button>

                <button
                  className="btn btn-outline-primary"
                  disabled={safeCurrentPage >= totalPages}
                  onClick={() => setCurrentPage(page => page + 1)}
                >
                  Next
                </button>

              </div>

            </div>

          </div>

        )}

      </section>

    </div>
  )
}

export default StudentManagement
