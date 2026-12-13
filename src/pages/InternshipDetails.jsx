
import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'

function InternshipDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [internship, setInternship] = useState(null)
  const [fetching, setFetching] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [isError, setIsError] = useState(false)

  // FETCH INTERNSHIP FROM MONGODB
  useEffect(() => {
    const fetchInternship = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/internships/${id}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Internship not found.')
        }

        setInternship(data)
      } catch (error) {
        console.error('Internship fetch error:', error)
        setInternship(null)
      } finally {
        setFetching(false)
      }
    }

    fetchInternship()
  }, [id])

  // OPEN APPLICATION FORM
  const handleApply = () => {
    const user = JSON.parse(
      localStorage.getItem('internhubUser') || 'null'
    )

    const token = localStorage.getItem('internhubToken')

    if (!user || !token) {
      navigate('/login')
      return
    }

    setShowForm(true)
    setMessage('')
    setIsError(false)
  }

  // SUBMIT APPLICATION
  const handleSubmit = async (e) => {
    e.preventDefault()

    const user = JSON.parse(
      localStorage.getItem('internhubUser') || 'null'
    )

    const token = localStorage.getItem('internhubToken')

    if (!user || !user.id || !token) {
      navigate('/login')
      return
    }

    if (!coverLetter.trim()) {
      setIsError(true)
      setMessage('Please enter your cover letter.')
      return
    }

    setLoading(true)
    setMessage('')
    setIsError(false)

    try {
      const response = await fetch(
        'http://localhost:5000/api/applications',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            internshipId: internship.id,
            internshipTitle: internship.title,
            company: internship.company,
            coverLetter: coverLetter.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Application failed.')
      }

      setMessage(
        data.message || 'Application submitted successfully!'
      )

      setCoverLetter('')
      setIsError(false)

    } catch (error) {
      setMessage(error.message || 'Unable to submit application.')
      setIsError(true)

    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="container text-center py-5">
        <p>Loading internship details...</p>
      </div>
    )
  }

  if (!internship) {
    return (
      <div className="container text-center py-5">
        <h2>Internship Not Found</h2>
        <Link to="/internships" className="btn btn-primary mt-3">
          Back to Internships
        </Link>
      </div>
    )
  }

  return (
    <div className="internhub">

      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
            InternHub.
          </Link>

          <Link to="/internships" className="btn btn-outline-primary">
            Back to Internships
          </Link>
        </div>
      </nav>

      <section className="container py-5">

        <div className="internship-card">

          <span className="badge bg-primary mb-3">
            {internship.type}
          </span>

          <h2 className="fw-bold text-primary mb-3">
            {internship.title}
          </h2>

          <h5 className="fw-semibold mb-4">
            {internship.company}
          </h5>

          <hr />

          <h4 className="fw-bold mt-4">
            Internship Information
          </h4>

          <p><strong>Location:</strong> {internship.location}</p>
          <p><strong>Duration:</strong> {internship.duration}</p>
          <p><strong>Stipend:</strong> {internship.stipend || 'Not specified'}</p>
          <p><strong>Category:</strong> {internship.type}</p>

          <hr />

          <h4 className="fw-bold mt-4">
            About This Internship
          </h4>

          <p>{internship.description}</p>

          <h4 className="fw-bold mt-4">
            Requirements
          </h4>

          <ul>
            {(internship.requirements || []).map(
              (requirement, index) => (
                <li key={index} className="mb-2">
                  {requirement}
                </li>
              )
            )}
          </ul>

          {!showForm && (
            <button
              className="btn btn-primary mt-3"
              onClick={handleApply}
            >
              Apply Now
            </button>
          )}

          {showForm && (
            <div className="mt-5">

              <hr />

              <h4 className="fw-bold text-primary mb-3">
                Internship Application
              </h4>

              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Cover Letter
                  </label>

                  <textarea
                    className="form-control"
                    rows="6"
                    placeholder="Write why you are interested in this internship..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    required
                  />
                </div>

                {message && (
                  <div className={`alert ${
                    isError ? 'alert-danger' : 'alert-success'
                  }`}>
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary ms-2"
                  onClick={() => {
                    setShowForm(false)
                    setMessage('')
                    setIsError(false)
                  }}
                  disabled={loading}
                >
                  Cancel
                </button>

              </form>
            </div>
          )}

        </div>
      </section>

      <footer className="text-center py-4">
        <h5 className="fw-bold text-primary">InternHub.</h5>
        <p className="text-secondary mb-0">
          © 2026 InternHub. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default InternshipDetails
