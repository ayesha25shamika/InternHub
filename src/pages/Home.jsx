
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function Home() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  // Sample internship data
  const internships = [
    {
      id: 1,
      title: 'Frontend Developer Intern',
      company: 'Tech Solutions',
      location: 'Remote',
      type: 'Work from Home',
      stipend: '₹10,000/month',
      category: 'Web Development',
      icon: '💻'
    },
    {
      id: 2,
      title: 'Embedded Systems Intern',
      company: 'ElectroTech',
      location: 'Bangalore',
      type: 'On-site',
      stipend: '₹12,000/month',
      category: 'Electronics',
      icon: '⚡'
    },
    {
      id: 3,
      title: 'Data Analyst Intern',
      company: 'DataWorks',
      location: 'Chennai',
      type: 'Hybrid',
      stipend: '₹8,000/month',
      category: 'Data Science',
      icon: '📊'
    }
  ]

  // Categories
  const categories = [
    { name: 'Web Development', icon: '💻' },
    { name: 'Data Science', icon: '📊' },
    { name: 'Electronics', icon: '⚡' },
    { name: 'UI/UX Design', icon: '🎨' },
    { name: 'Artificial Intelligence', icon: '🤖' },
    { name: 'Cybersecurity', icon: '🔐' }
  ]

  // Search and category filtering
  const filteredInternships = internships.filter((internship) => {
    const searchText = search.trim().toLowerCase()

    const matchesSearch =
      internship.title.toLowerCase().includes(searchText) ||
      internship.company.toLowerCase().includes(searchText) ||
      internship.category.toLowerCase().includes(searchText) ||
      internship.location.toLowerCase().includes(searchText) ||
      internship.type.toLowerCase().includes(searchText)

    const matchesCategory =
      selectedCategory === '' ||
      internship.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  const handleSearch = (e) => {
    e.preventDefault()

    document.getElementById('internships')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  const selectCategory = (category) => {
    setSelectedCategory(
      selectedCategory === category ? '' : category
    )

    document.getElementById('internships')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  return (
    <div className="internhub home-page">

      {/* NAVIGATION */}

      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4 py-3">
        <div className="container">

          <Link className="navbar-brand fw-bold fs-3 text-primary" to="/">
            InternHub.
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>

            <ul className="navbar-nav mx-auto gap-lg-3">

              <li className="nav-item">
                <Link
                  className="nav-link active"
                  to="/"
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  className="nav-link"
                  to="/internships"
                  onClick={() => setMenuOpen(false)}
                >
                  Find Internships
                </Link>
              </li>

              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#categories"
                  onClick={() => setMenuOpen(false)}
                >
                  Categories
                </a>
              </li>

              <li className="nav-item">
                <a
                  className="nav-link"
                  href="#about"
                  onClick={() => setMenuOpen(false)}
                >
                  About
                </a>
              </li>

            </ul>

            <div className="d-flex gap-2 home-nav-buttons">

              <Link
                className="btn btn-outline-primary px-4"
                to="/login"
              >
                Login
              </Link>

              <Link
                className="btn btn-primary px-4"
                to="/register"
              >
                Get Started
              </Link>

            </div>

          </div>
        </div>
      </nav>

      {/* HERO SECTION */}

      <section className="hero-section">
        <div className="container text-center">

          <span className="badge bg-primary-subtle text-primary p-2 mb-3">
            ✨ Your Career Starts Here
          </span>

          <h1 className="display-4 fw-bold">
            Discover Opportunities.
            <br />
            <span>Build Your Future.</span>
          </h1>

          <p className="lead mt-4">
            Explore internships, gain practical experience and
            take the next step towards your dream career.
          </p>

          {/* SEARCH */}

          <form className="search-box mx-auto mt-5" onSubmit={handleSearch}>

            <input
              type="text"
              className="form-control"
              placeholder="Search by internship, company, skill or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setSearch('')}
              >
                Clear
              </button>
            )}

            <button type="submit" className="btn btn-primary px-4">
              Search
            </button>

          </form>

          <div className="hero-actions mt-4">
            <Link to="/internships" className="btn btn-light btn-lg">
              Explore Internships →
            </Link>

            <Link to="/register" className="btn btn-outline-light btn-lg">
              Join InternHub
            </Link>
          </div>

          <p className="mt-4 small hero-note">
            Find opportunities in technology, electronics, design and more.
          </p>

        </div>
      </section>

      {/* HIGHLIGHTS */}

      <section className="container home-highlights">
        <div className="row g-3 text-center">

          <div className="col-12 col-md-4">
            <div className="highlight-card">
              <span>🎯</span>
              <h5>Discover Opportunities</h5>
              <p>Explore internship opportunities across different fields.</p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="highlight-card">
              <span>🚀</span>
              <h5>Build Your Skills</h5>
              <p>Gain experience and prepare for your professional journey.</p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="highlight-card">
              <span>📁</span>
              <h5>Track Applications</h5>
              <p>Keep your internship applications organized in one place.</p>
            </div>
          </div>

        </div>
      </section>

      {/* CATEGORIES */}

      <section className="container home-categories py-5" id="categories">

        <div className="text-center mb-5">

          <span className="section-tag">EXPLORE YOUR INTERESTS</span>

          <h2 className="fw-bold mt-2">
            Explore Categories
          </h2>

          <p className="text-secondary">
            Find opportunities that match your passion and skills.
          </p>

        </div>

        <div className="row g-4">

          {categories.map((category) => (

            <div className="col-6 col-md-4 col-lg-2" key={category.name}>

              <button
                type="button"
                className={`category-card text-center ${
                  selectedCategory === category.name ? 'selected' : ''
                }`}
                onClick={() => selectCategory(category.name)}
              >

                <span className="category-icon">
                  {category.icon}
                </span>

                <h6>{category.name}</h6>

              </button>

            </div>

          ))}

        </div>

        {selectedCategory && (
          <div className="text-center mt-4">
            <button
              className="btn btn-outline-primary"
              onClick={() => setSelectedCategory('')}
            >
              Clear Category Filter
            </button>
          </div>
        )}

      </section>

      {/* FEATURED INTERNSHIPS */}

      <section className="home-featured py-5" id="internships">

        <div className="container">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

            <div>
              <span className="section-tag">START YOUR JOURNEY</span>

              <h2 className="fw-bold mt-2">
                Featured Internships
              </h2>

              <p className="text-secondary mb-0">
                Discover opportunities to gain real-world experience.
              </p>
            </div>

            <span className="badge bg-primary fs-6">
              {filteredInternships.length} Results
            </span>

          </div>

          <div className="row g-4">

            {filteredInternships.length > 0 ? (

              filteredInternships.map((internship) => (

                <div className="col-md-6 col-lg-4" key={internship.id}>

                  <div className="internship-card home-internship-card h-100">

                    <div className="d-flex justify-content-between align-items-center">

                      <span className="internship-icon">
                        {internship.icon}
                      </span>

                      <span className="badge bg-primary-subtle text-primary">
                        {internship.category}
                      </span>

                    </div>

                    <h5 className="fw-bold mt-4">
                      {internship.title}
                    </h5>

                    <p className="text-secondary mb-3">
                      {internship.company}
                    </p>

                    <hr />

                    <p>📍 {internship.location}</p>
                    <p>💼 {internship.type}</p>
                    <p>💰 {internship.stipend}</p>

                    <Link
                      to={`/internship/${internship.id}`}
                      className="btn btn-outline-primary w-100 mt-3"
                    >
                      View Details →
                    </Link>

                  </div>

                </div>

              ))

            ) : (

              <div className="col-12 text-center py-5">

                <div className="empty-search-icon">🔍</div>

                <h5 className="mt-3">
                  No internships found
                </h5>

                <p className="text-secondary">
                  Try another keyword or explore all categories.
                </p>

                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setSearch('')
                    setSelectedCategory('')
                  }}
                >
                  View All Internships
                </button>

              </div>

            )}

          </div>

          <div className="text-center mt-5">

            <Link to="/internships" className="btn btn-primary px-5 py-3">
              View All Internships →
            </Link>

          </div>

        </div>

      </section>

      {/* ABOUT */}

      <section className="about-section" id="about">

        <div className="container text-center">

          <span className="badge bg-light text-primary mb-3">
            ABOUT INTERNHUB
          </span>

          <h2 className="fw-bold">
            One Platform. Endless Opportunities.
          </h2>

          <p className="mt-3">
            InternHub helps students discover internship opportunities,
            develop their skills and organize their application journey
            in one convenient platform.
          </p>

          <p className="mt-2">
            Whether you are exploring technology, electronics, design
            or business, take the next step towards your professional journey.
          </p>

          <Link
            to="/internships"
            className="btn btn-light text-primary fw-bold px-4 py-3 mt-3"
          >
            Explore Internships →
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="text-center py-4">

        <h5 className="fw-bold text-primary">
          InternHub.
        </h5>

        <p className="text-secondary mb-0">
          Discover. Learn. Grow.
        </p>

        <p className="text-secondary small mb-0 mt-2">
          © 2026 InternHub. All rights reserved.
        </p>

      </footer>

    </div>
  )
}

export default Home
