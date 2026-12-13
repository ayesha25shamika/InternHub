
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Internships() {
  const [internships, setInternships] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const navigate = useNavigate()
  const token = localStorage.getItem('internhubToken')

  // FETCH INTERNSHIPS FROM MONGODB
  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/internships'
        )

        const data = await response.json()

        if (response.ok) {
          setInternships(data)
        } else {
          setMessage(data.message || 'Unable to load internships.')
        }
      } catch (error) {
        console.error('Internship fetch error:', error)
        setMessage('Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchInternships()
  }, [])

  // FETCH EXISTING BOOKMARKS
  useEffect(() => {
    const fetchBookmarks = async () => {
      if (!token) return

      try {
        const response = await fetch(
          'http://localhost:5000/api/bookmarks',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (response.ok) {
          setBookmarks(data.bookmarks || [])
        }
      } catch (error) {
        console.error('Error fetching bookmarks:', error)
      }
    }

    fetchBookmarks()
  }, [token])

  // ADD OR REMOVE BOOKMARK
  const toggleBookmark = async (internshipId) => {
    if (!token) {
      alert('Please login to save internships.')
      navigate('/login')
      return
    }

    const id = String(internshipId)
    const isBookmarked = bookmarks.includes(id)

    try {
      const response = await fetch(
        `http://localhost:5000/api/bookmarks/${id}`,
        {
          method: isBookmarked ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Something went wrong.')
        return
      }

      setBookmarks(data.bookmarks || [])
      setMessage(
        isBookmarked
          ? 'Bookmark removed successfully!'
          : 'Internship saved successfully!'
      )

    } catch (error) {
      console.error('Bookmark error:', error)
      setMessage('Unable to connect to the server.')
    }
  }

  return (
    <div className="internhub">
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
            InternHub.
          </Link>

          <div className="d-flex gap-2">
            <Link to="/dashboard" className="btn btn-outline-primary">
              Dashboard
            </Link>

            <Link to="/saved-internships" className="btn btn-outline-primary">
              Saved Internships
            </Link>
          </div>
        </div>
      </nav>

      <section className="container py-5">
        <h2 className="fw-bold text-primary mb-2">
          Explore Internship Opportunities
        </h2>

        <p className="text-secondary mb-4">
          Discover opportunities and take the next step in your career.
        </p>

        {message && (
          <div className="alert alert-info">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-secondary">Loading internships...</p>
        ) : internships.length === 0 ? (
          <p className="text-secondary">No internships available currently.</p>
        ) : (
          <div className="row g-4">
            {internships.map((internship) => {
              const isBookmarked = bookmarks.includes(
                String(internship.id)
              )

              return (
                <div className="col-md-6 col-lg-4" key={internship.id}>
                  <div className="internship-card h-100">
                    <span className="badge bg-primary mb-3">
                      {internship.type}
                    </span>

                    <h5 className="fw-bold">
                      {internship.title}
                    </h5>

                    <p className="text-primary fw-semibold mb-2">
                      {internship.company}
                    </p>

                    <p className="text-secondary mb-2">
                      <strong>Location:</strong> {internship.location}
                    </p>

                    <p className="text-secondary mb-3">
                      <strong>Duration:</strong> {internship.duration}
                    </p>

                    <p>{internship.description}</p>

                    <div className="d-flex flex-wrap gap-2 mt-3">
                      <Link
                        to={`/internship/${internship.id}`}
                        className="btn btn-primary"
                      >
                        View Details
                      </Link>

                      <button
                        className={`btn ${
                          isBookmarked
                            ? 'btn-warning'
                            : 'btn-outline-warning'
                        }`}
                        onClick={() => toggleBookmark(internship.id)}
                      >
                        {isBookmarked ? '★ Saved' : '☆ Save'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default Internships
