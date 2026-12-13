
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function SavedInternships() {
  const [internships, setInternships] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()
  const token = localStorage.getItem('internhubToken')

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setLoading(false)
        navigate('/login')
        return
      }

      try {
        const [internshipResponse, bookmarkResponse] = await Promise.all([
          fetch('http://localhost:5000/api/internships'),
          fetch('http://localhost:5000/api/bookmarks', {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })
        ])

        const internshipData = await internshipResponse.json()
        const bookmarkData = await bookmarkResponse.json()

        if (!internshipResponse.ok) {
          throw new Error('Unable to fetch internships.')
        }

        if (!bookmarkResponse.ok) {
          throw new Error(bookmarkData.message || 'Unable to fetch bookmarks.')
        }

        setInternships(internshipData)
        setBookmarks(bookmarkData.bookmarks || [])

      } catch (error) {
        console.error('Fetch error:', error)
        alert(error.message || 'Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token, navigate])

  const removeBookmark = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/bookmarks/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setBookmarks(data.bookmarks || [])
      } else {
        alert(data.message || 'Unable to remove bookmark.')
      }
    } catch (error) {
      console.error('Remove bookmark error:', error)
      alert('Unable to connect to the server.')
    }
  }

  const savedInternships = internships.filter(internship =>
    bookmarks.includes(String(internship.id))
  )

  return (
    <div className="internhub">
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
            InternHub.
          </Link>

          <Link to="/internships" className="btn btn-outline-primary">
            Explore Internships
          </Link>
        </div>
      </nav>

      <section className="container py-5">
        <h2 className="fw-bold text-primary mb-2">
          My Saved Internships
        </h2>

        <p className="text-secondary mb-4">
          Keep track of opportunities you are interested in.
        </p>

        {loading ? (
          <p>Loading saved internships...</p>
        ) : savedInternships.length === 0 ? (
          <div className="text-center py-5">
            <h4>No saved internships yet!</h4>

            <p className="text-secondary">
              Explore internships and save the ones you like.
            </p>

            <Link to="/internships" className="btn btn-primary">
              Explore Internships
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {savedInternships.map(internship => (
              <div className="col-md-6 col-lg-4" key={internship.id}>
                <div className="internship-card h-100">
                  <span className="badge bg-primary mb-3">
                    {internship.type}
                  </span>

                  <h5 className="fw-bold">
                    {internship.title}
                  </h5>

                  <p className="text-primary fw-semibold">
                    {internship.company}
                  </p>

                  <p className="text-secondary">
                    <strong>Location:</strong> {internship.location}
                  </p>

                  <p className="text-secondary">
                    <strong>Duration:</strong> {internship.duration}
                  </p>

                  <p>{internship.description}</p>

                  <div className="d-flex gap-2 mt-3">
                    <Link
                      to={`/internship/${internship.id}`}
                      className="btn btn-primary"
                    >
                      View Details
                    </Link>

                    <button
                      className="btn btn-outline-danger"
                      onClick={() => removeBookmark(internship.id)}
                    >
                      Remove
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

export default SavedInternships
