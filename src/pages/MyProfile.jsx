
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function MyProfile() {
  const navigate = useNavigate()

  const user = JSON.parse(
    localStorage.getItem('internhubUser') || 'null'
  )

  const token = localStorage.getItem('internhubToken')

  const [resume, setResume] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [resumeUrl, setResumeUrl] = useState(null)

  useEffect(() => {
    if (!token) {
      navigate('/login')
    }
  }, [token, navigate])

  // FETCH EXISTING RESUME
  useEffect(() => {
    let objectUrl = null

    const fetchResume = async () => {
      if (!token) return

      try {
        const response = await fetch(
          'http://localhost:5000/api/resume',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (response.ok) {
          const blob = await response.blob()

          objectUrl = URL.createObjectURL(blob)

          setResumeUrl(objectUrl)
          setResume(true)
        } else {
          setResume(null)
        }

      } catch (error) {
        console.error('Resume fetch error:', error)
      }
    }

    fetchResume()

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [token])

  if (!user) {
    return null
  }

  // SELECT PDF FILE
  const handleFileChange = (event) => {
    const file = event.target.files[0]

    setMessage('')
    setSelectedFile(null)

    if (!file) return

    if (
      file.type !== 'application/pdf' ||
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setMessage('Please select a PDF file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('File size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  // UPLOAD OR REPLACE RESUME
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage('Please select a resume first.')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('resume', selectedFile)

      const response = await fetch(
        'http://localhost:5000/api/resume',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Resume upload failed.')
        return
      }

      // Fetch the newly uploaded resume
      const resumeResponse = await fetch(
        'http://localhost:5000/api/resume',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (resumeResponse.ok) {
        const blob = await resumeResponse.blob()
        const newUrl = URL.createObjectURL(blob)

        if (resumeUrl) {
          URL.revokeObjectURL(resumeUrl)
        }

        setResumeUrl(newUrl)
        setResume(true)
      }

      setSelectedFile(null)
      setMessage('Resume uploaded successfully!')

    } catch (error) {
      console.error('Upload error:', error)
      setMessage('Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="internhub">
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
            InternHub.
          </Link>

          <Link to="/dashboard" className="btn btn-outline-primary">
            Dashboard
          </Link>
        </div>
      </nav>

      <section className="container py-5">
        <h2 className="fw-bold text-primary mb-2">
          My Profile
        </h2>

        <p className="text-secondary mb-4">
          View your registered student information.
        </p>

        <div className="internship-card p-4">
          <h4 className="fw-bold mb-4">
            Student Information
          </h4>

          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>College:</strong> {user.college}</p>
          <p><strong>Department:</strong> {user.department}</p>
          <p><strong>Year:</strong> {user.year}</p>

          <hr className="my-4" />

          <h4 className="fw-bold mb-3">
            My Resume
          </h4>

          <p className="text-secondary">
            Upload your latest resume in PDF format. Maximum size: 5 MB.
          </p>

          {resume ? (
            <p className="text-success fw-semibold">
              Your resume is uploaded.
            </p>
          ) : (
            <p className="text-secondary">
              You haven't uploaded a resume yet.
            </p>
          )}

          <input
            type="file"
            className="form-control mb-3"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
          />

          {selectedFile && (
            <p className="text-secondary">
              Selected file: {selectedFile.name}
            </p>
          )}

          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn btn-primary"
              onClick={handleUpload}
              disabled={loading || !selectedFile}
            >
              {loading
                ? 'Uploading...'
                : resume
                  ? 'Replace Resume'
                  : 'Upload Resume'}
            </button>

            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline-primary"
              >
                View Resume
              </a>
            )}
          </div>

          {message && (
            <div className="alert alert-info mt-3 mb-0">
              {message}
            </div>
          )}

          <hr className="my-4" />

          <Link to="/dashboard" className="btn btn-outline-primary">
            Back to Dashboard
          </Link>
        </div>
      </section>
    </div>
  )
}

export default MyProfile
