
import { Link, useNavigate } from 'react-router-dom'

function Dashboard() {
  const navigate = useNavigate()

  // Get logged-in student details
  const user = JSON.parse(
    localStorage.getItem('internhubUser') || 'null'
  )

  // Redirect if user is not logged in
  if (!user) {
    navigate('/login')
    return null
  }

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('internhubUser')
    navigate('/login')
  }

  return (
    <div className="internhub">

      {/* Navigation */}
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">

          <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
            InternHub.
          </Link>

          <button
            className="btn btn-outline-danger"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </nav>

      {/* Dashboard */}
      <section className="container py-5">

        <div className="p-4 rounded-4 bg-primary text-white mb-4">

          <h2 className="fw-bold">
            Welcome, {user.name}!
          </h2>

          <p className="mb-0">
            Your journey towards the right internship starts here.
          </p>

        </div>

        {/* Student Profile */}
        <h3 className="fw-bold mb-3">
          Student Profile
        </h3>

        <div className="row g-4 mb-5">

          <div className="col-md-6">
            <div className="internship-card h-100">
              <h5 className="text-primary fw-bold">Personal Details</h5>

              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
            </div>
          </div>

          <div className="col-md-6">
            <div className="internship-card h-100">
              <h5 className="text-primary fw-bold">Academic Details</h5>

              <p><strong>College:</strong> {user.college}</p>
              <p><strong>Department:</strong> {user.department}</p>
              <p><strong>Year:</strong> {user.year}</p>
            </div>
          </div>

        </div>

        {/* Dashboard Features */}
        <h3 className="fw-bold mb-3">
          Explore InternHub
        </h3>

        <div className="row g-4">

          <div className="col-md-4">
            <div className="internship-card h-100">
              <h5 className="fw-bold text-primary">
                Internship Opportunities
              </h5>

              <p className="text-secondary">
                Discover internship opportunities that match your interests.
              </p>

            <Link to="/my-profile" className="btn btn-primary">
  View My Profile
</Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="internship-card h-100">
              <h5 className="fw-bold text-primary">
                My Applications
              </h5>

              <p className="text-secondary">
                Track the status of your internship applications.
              </p>

              <Link to="/my-applications" className="btn btn-primary">
  View My Applications
</Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="internship-card h-100">
              <h5 className="fw-bold text-primary">
                My Profile
              </h5>

              <p className="text-secondary">
                View your academic and personal information.
              </p>

              <Link to="/internships" className="btn btn-primary">
  Explore Internships
</Link>
            </div>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="text-center py-4">
        <h5 className="fw-bold text-primary">InternHub.</h5>

        <p className="text-secondary mb-0">
          © 2026 InternHub. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default Dashboard
