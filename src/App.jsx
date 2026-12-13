
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SavedInternships from './pages/SavedInternships'
import Home from './pages/Home'
import Internships from './pages/Internships'
import Login from './pages/Login'
import Register from './pages/Register'
import InternshipDetails from './pages/InternshipDetails'
import Dashboard from './pages/Dashboard'
import MyApplications from './pages/MyApplications'
import MyProfile from './pages/MyProfile'
import AdminDashboard from './pages/AdminDashboard'
import StudentManagement from './pages/StudentManagement'
import StudentDetails from './pages/StudentDetails'
import AdminInternships from './pages/AdminInternships'
function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />

        <Route
          path="/internships"
          element={<Internships />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/internship/:id"
          element={<InternshipDetails />}
        />
        <Route path="/admin-internships" element={<AdminInternships />} />

        {/* STUDENT ROUTES */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />
        <Route
  path="/saved-internships"
  element={<SavedInternships />}
/>
        <Route
          path="/my-applications"
          element={<MyApplications />}
        />

        <Route
          path="/my-profile"
          element={<MyProfile />}
        />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin-students"
          element={<StudentManagement />}
        />

        <Route
          path="/admin-students/:id"
          element={<StudentDetails />}
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App
