
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const emptyForm = {
  title: '',
  company: '',
  location: '',
  duration: '',
  type: '',
  stipend: '',
  description: '',
  requirements: ''
}

function AdminInternships() {
  const navigate = useNavigate()
  const token = localStorage.getItem('internhubToken')

  const [internships, setInternships] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const fetchInternships = async () => {
    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/internships',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch internships.')
      }

      setInternships(data)
    } catch (error) {
      setMessage(error.message)
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const user = JSON.parse(
      localStorage.getItem('internhubUser') || 'null'
    )

    if (!token || !user || user.role !== 'admin') {
      navigate('/login')
      return
    }

    fetchInternships()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setMessage('')
    setIsError(false)

    const requirements = form.requirements
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)

    const payload = {
      ...form,
      requirements
    }

    try {
      const url = editingId
        ? `http://localhost:5000/api/admin/internships/${editingId}`
        : 'http://localhost:5000/api/admin/internships'

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save internship.')
      }

      setMessage(data.message || 'Saved successfully!')
      setIsError(false)
      setForm(emptyForm)
      setEditingId(null)

      await fetchInternships()
    } catch (error) {
      setMessage(error.message)
      setIsError(true)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (internship) => {
    setEditingId(internship.id)

    setForm({
      title: internship.title || '',
      company: internship.company || '',
      location: internship.location || '',
      duration: internship.duration || '',
      type: internship.type || '',
      stipend: internship.stipend || '',
      description: internship.description || '',
      requirements: (internship.requirements || []).join(', ')
    })

    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship?')) {
      return
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/internships/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete internship.')
      }

      setMessage(data.message)
      setIsError(false)

      if (editingId === id) {
        setEditingId(null)
        setForm(emptyForm)
      }

      await fetchInternships()
    } catch (error) {
      setMessage(error.message)
      setIsError(true)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
    setMessage('')
  }

  return (
    <div className="internhub">
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3 text-primary">
            InternHub.
          </Link>

          <div className="d-flex gap-2">
            <Link to="/admin-dashboard" className="btn btn-outline-primary">
              Dashboard
            </Link>

            <Link to="/internships" className="btn btn-outline-secondary">
              View Internships
            </Link>
          </div>
        </div>
      </nav>

      <section className="container py-5">
        <h2 className="fw-bold text-primary mb-2">
          Internship Management
        </h2>

        <p className="text-secondary mb-4">
          Add, update and manage internship opportunities.
        </p>

        <div className="card shadow-sm border-0 p-4 mb-5">
          <h4 className="fw-bold mb-4">
            {editingId ? 'Edit Internship' : 'Add New Internship'}
          </h4>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Internship Title *</label>
                <input
                  className="form-control"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Company *</label>
                <input
                  className="form-control"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Location *</label>
                <input
                  className="form-control"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Duration *</label>
                <input
                  className="form-control"
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="e.g. 3 Months"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Category *</label>
                <input
                  className="form-control"
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Stipend</label>
                <input
                  className="form-control"
                  name="stipend"
                  value={form.stipend}
                  onChange={handleChange}
                  placeholder="e.g. ₹10,000/month"
                />
              </div>

              <div className="col-12">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-control"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">
                  Requirements (separate with commas)
                </label>
                <textarea
                  className="form-control"
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  rows="2"
                  placeholder="C, Java, Problem solving"
                />
              </div>
            </div>

            {message && (
              <div className={`alert mt-3 ${isError ? 'alert-danger' : 'alert-success'}`}>
                {message}
              </div>
            )}

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Internship'
                    : 'Add Internship'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelEdit}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>

        <h4 className="fw-bold mb-4">
          Existing Internships ({internships.length})
        </h4>

        {loading ? (
          <p>Loading internships...</p>
        ) : internships.length === 0 ? (
          <p>No internships available.</p>
        ) : (
          <div className="row g-4">
            {internships.map(internship => (
              <div className="col-md-6" key={internship.id}>
                <div className="internship-card h-100">
                  <span className="badge bg-primary mb-3">
                    {internship.type}
                  </span>

                  <h5 className="fw-bold">{internship.title}</h5>

                  <p className="text-primary fw-semibold">
                    {internship.company}
                  </p>

                  <p className="text-secondary mb-1">
                    {internship.location} | {internship.duration}
                  </p>

                  <p className="mb-2">
                    <strong>Stipend:</strong> {internship.stipend || 'Not specified'}
                  </p>

                  <p>{internship.description}</p>

                  <div className="d-flex gap-2 mt-3">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => handleEdit(internship)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-outline-danger"
                      onClick={() => handleDelete(internship.id)}
                    >
                      Delete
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

export default AdminInternships
