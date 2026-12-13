
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const multer = require('multer')
const path = require('path')
const User = require('./models/User')
const Application = require('./models/Application')
const Internship = require('./models/Internship')
const fs = require('fs')
dotenv.config()

const app = express()
// ==========================================
// RESUME UPLOAD CONFIGURATION
// ==========================================

const uploadDirectory = path.join(__dirname, 'uploads')

// Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory)
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + '-' + Math.round(Math.random() * 1E9) + '.pdf'

    cb(null, uniqueName)
  }
})

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === 'application/pdf' &&
    path.extname(file.originalname).toLowerCase() === '.pdf'
  ) {
    cb(null, true)
  } else {
    cb(new Error('Only PDF files are allowed.'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
})

app.use(cors())
app.use(express.json())

// ==========================================
// JWT AUTHENTICATION MIDDLEWARE
// ==========================================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']

  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({
      message: 'Access denied. Please login.'
    })
  }

  jwt.verify(token, process.env.JWT_SECRET, (error, user) => {
    if (error) {
      return res.status(403).json({
        message: 'Invalid or expired token.'
      })
    }

    req.user = user
    next()
  })
}

// ==========================================
// ADMIN AUTHORIZATION MIDDLEWARE
// ==========================================

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Admin access required.'
    })
  }

  next()
}

// ==========================================
// HOME ROUTE
// ==========================================

app.get('/', (req, res) => {
  res.send('InternHub Backend is Running!')
})


// ==========================================
// STUDENT REGISTRATION
// ==========================================

app.post('/api/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      college,
      department,
      year
    } = req.body

    // Validate required student fields
    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !confirmPassword ||
      !college?.trim() ||
      !department?.trim() ||
      !year?.trim()
    ) {
      return res.status(400).json({
        message: 'Please fill in all fields.'
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must contain at least 6 characters.'
      })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: 'Passwords do not match.'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(400).json({
        message: 'Email is already registered.'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      college: college.trim(),
      department: department.trim(),
      year: year.trim(),
      role: 'student'
    })

    await newUser.save()

    res.status(201).json({
      message: 'Registration successful!'
    })

  } catch (error) {
    console.error('Registration error:', error)

    res.status(500).json({
      message: 'Registration failed.'
    })
  }
})


// ==========================================
// LOGIN - STUDENT AND ADMIN
// ==========================================

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter email and password.'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail
    })

    if (!user) {
      return res.status(400).json({
        message: 'Invalid email or password.'
      })
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordValid) {
      return res.status(400).json({
        message: 'Invalid email or password.'
      })
    }

    // GENERATE JWT TOKEN

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    )

    res.status(200).json({
      message: 'Login successful!',

      token,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        department: user.department,
        year: user.year,
        role: user.role
      }
    })

  } catch (error) {
    res.status(500).json({
      message: 'Login failed.',
      error: error.message
    })
  }
})

// ==========================================
// STUDENT - GET SAVED BOOKMARKS
// ==========================================

app.get(
  '/api/bookmarks',
  authenticateToken,
  async (req, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({
          message: 'Only students can access bookmarks.'
        })
      }

      const student = await User.findById(req.user.id)

      if (!student) {
        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      res.status(200).json({
        bookmarks: student.bookmarks || []
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to fetch bookmarks.'
      })
    }
  }
)


// ==========================================
// STUDENT - ADD BOOKMARK
// ==========================================

app.post(
  '/api/bookmarks/:internshipId',
  authenticateToken,
  async (req, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({
          message: 'Only students can bookmark internships.'
        })
      }

      const internshipId = Number(req.params.internshipId)

      if (!Number.isInteger(internshipId) || internshipId <= 0) {
        return res.status(400).json({
          message: 'Invalid internship ID.'
        })
      }

      const student = await User.findById(req.user.id)

      if (!student) {
        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      if (!student.bookmarks.includes(String(internshipId))) {
        student.bookmarks.push(String(internshipId))
        await student.save()
      }

      res.status(200).json({
        message: 'Internship bookmarked successfully!',
        bookmarks: student.bookmarks
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to bookmark internship.'
      })
    }
  }
)


// ==========================================
// STUDENT - REMOVE BOOKMARK
// ==========================================

app.delete(
  '/api/bookmarks/:internshipId',
  authenticateToken,
  async (req, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({
          message: 'Only students can remove bookmarks.'
        })
      }

      const internshipId = Number(req.params.internshipId)

      if (!Number.isInteger(internshipId) || internshipId <= 0) {
        return res.status(400).json({
          message: 'Invalid internship ID.'
        })
      }

      const student = await User.findById(req.user.id)

      if (!student) {
        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      student.bookmarks = student.bookmarks.filter(
        id => id !== String(internshipId)
      )

      await student.save()

      res.status(200).json({
        message: 'Bookmark removed successfully!',
        bookmarks: student.bookmarks
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to remove bookmark.'
      })
    }
  }
)

 // ==========================================
 // STUDENT - UPLOAD OR REPLACE RESUME
 // ==========================================

app.post(
  '/api/resume',
  authenticateToken,

  (req, res, next) => {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can upload resumes.'
      })
    }

    upload.single('resume')(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message: error.message || 'Resume upload failed.'
        })
      }

      next()
    })
  },

  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Please select a PDF resume.'
        })
      }

      // Verify that the uploaded file starts with a PDF signature
      const fileContent = fs.readFileSync(req.file.path)
      const fileSignature = fileContent.subarray(0, 5).toString()

      if (fileSignature !== '%PDF-') {
        fs.unlinkSync(req.file.path)

        return res.status(400).json({
          message: 'The uploaded file is not a valid PDF.'
        })
      }

      const student = await User.findById(req.user.id)

      if (!student) {
        fs.unlinkSync(req.file.path)

        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      // Remove the previous resume file, if one exists
      if (student.resume?.path) {
        const oldPath = path.join(
          uploadDirectory,
          path.basename(student.resume.path)
        )

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath)
        }
      }

      // Save new resume information in MongoDB
      student.resume = {
        filename: req.file.originalname,
        path: req.file.filename,
        uploadedAt: new Date()
      }

      await student.save()

      res.status(200).json({
        message: 'Resume uploaded successfully!',
        resume: student.resume
      })

    } catch (error) {
      console.error('Resume upload error:', error)

      res.status(500).json({
        message: 'Resume upload failed.'
      })
    }
  }
)


// ==========================================
// STUDENT - VIEW OWN RESUME
// ==========================================

app.get(
  '/api/resume',
  authenticateToken,
  async (req, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({
          message: 'Only students can view their resumes.'
        })
      }

      const student = await User.findById(req.user.id)

      if (!student || !student.resume?.path) {
        return res.status(404).json({
          message: 'No resume uploaded yet.'
        })
      }

      const resumePath = path.join(
        uploadDirectory,
        path.basename(student.resume.path)
      )

      if (!fs.existsSync(resumePath)) {
        return res.status(404).json({
          message: 'Resume file not found.'
        })
      }

      res.sendFile(resumePath)

    } catch (error) {
      console.error('Resume retrieval error:', error)

      res.status(500).json({
        message: 'Unable to retrieve resume.'
      })
    }
  }
)


// ==========================================
// STUDENT ONLY - SUBMIT APPLICATION
// ==========================================

app.post(
  '/api/applications',
  authenticateToken,
  async (req, res) => {
    try {
      if (req.user.role !== 'student') {
        return res.status(403).json({
          message: 'Only students can submit applications.'
        })
      }

      const {
        internshipId,
        internshipTitle,
        company,
        coverLetter
      } = req.body

      // Get student ID from verified JWT

      const studentId = req.user.id

      if (
        internshipId === undefined ||
        !internshipTitle ||
        !company ||
        !coverLetter
      ) {
        return res.status(400).json({
          message: 'Please provide all application details.'
        })
      }

      const numericInternshipId = Number(internshipId)

      if (
        !Number.isInteger(numericInternshipId) ||
        numericInternshipId <= 0
      ) {
        return res.status(400).json({
          message: 'Invalid internship ID.'
        })
      }

      const student = await User.findById(studentId)

      if (!student) {
        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      const existingApplication = await Application.findOne({
        student: studentId,
        internshipId: numericInternshipId
      })

      if (existingApplication) {
        return res.status(400).json({
          message: 'You have already applied for this internship.'
        })
      }

      const newApplication = new Application({
        student: studentId,
        internshipId: numericInternshipId,
        internshipTitle,
        company,
        coverLetter,
        status: 'Pending'
      })

      await newApplication.save()

      res.status(201).json({
        message: 'Application submitted successfully!',
        application: newApplication
      })

    } catch (error) {
      console.error('APPLICATION ERROR:', error)

      res.status(500).json({
        message: 'Application submission failed.',
        error: error.message
      })
    }
  }
)

// ==========================================
// ADMIN - GET ALL APPLICATIONS
// ==========================================

app.get(
  '/api/admin/applications',
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const applications = await Application.find()
        .populate(
          'student',
          'name email college department year'
        )
        .sort({ createdAt: -1 })

      res.status(200).json({
        message: 'All applications fetched successfully.',
        applications
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to fetch applications.',
        error: error.message
      })
    }
  }
)

// ==========================================
// ADMIN - UPDATE APPLICATION STATUS
// ==========================================

app.put(
  '/api/admin/applications/:id/status',
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { status } = req.body

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          message: 'Invalid application ID.'
        })
      }

      if (!['Pending', 'Accepted', 'Rejected'].includes(status)) {
        return res.status(400).json({
          message: 'Invalid application status.'
        })
      }

      const application = await Application.findByIdAndUpdate(
        req.params.id,
        { status },
        {
          new: true,
          runValidators: true
        }
      )

      if (!application) {
        return res.status(404).json({
          message: 'Application not found.'
        })
      }

      res.status(200).json({
        message: 'Application status updated successfully.',
        application
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to update application status.',
        error: error.message
      })
    }
  }
)

// ==========================================
// ADMIN - GET ALL REGISTERED STUDENTS
// ==========================================

app.get(
  '/api/admin/users',
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const students = await User.find({
        role: 'student'
      })
        .select('-password')
        .sort({ createdAt: -1 })
        .lean()

      const studentsWithCounts = await Promise.all(
        students.map(async (student) => {
          const applicationCount = await Application.countDocuments({
            student: student._id
          })

          return {
            ...student,
            applicationCount
          }
        })
      )

      res.status(200).json({
        message: 'Students fetched successfully.',
        students: studentsWithCounts
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to fetch students.',
        error: error.message
      })
    }
  }
)

// ==========================================
// ADMIN - GET INDIVIDUAL STUDENT DETAILS
// ==========================================

app.get(
  '/api/admin/users/:id',
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { id } = req.params

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: 'Invalid student ID.'
        })
      }

      const student = await User.findOne({
        _id: id,
        role: 'student'
      }).select('-password')

      if (!student) {
        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      const applications = await Application.find({
        student: id
      }).sort({ createdAt: -1 })

      res.status(200).json({
        message: 'Student details fetched successfully.',
        student,
        applications
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to fetch student details.',
        error: error.message
      })
    }
  }
)

 // ==========================================
 // ADMIN - VIEW STUDENT RESUME
 // ==========================================

app.get(
  '/api/admin/users/:id/resume',
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { id } = req.params

      // Validate student ID
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: 'Invalid student ID.'
        })
      }

      // Find the student
      const student = await User.findOne({
        _id: id,
        role: 'student'
      })

      if (!student || !student.resume?.path) {
        return res.status(404).json({
          message: 'No resume uploaded by this student.'
        })
      }

      // Locate the resume file
      const resumePath = path.join(
        uploadDirectory,
        path.basename(student.resume.path)
      )

      if (!fs.existsSync(resumePath)) {
        return res.status(404).json({
          message: 'Resume file not found.'
        })
      }

      // Send PDF to admin
      res.type('application/pdf')
      res.sendFile(resumePath)

    } catch (error) {
      console.error('Admin resume error:', error)

      res.status(500).json({
        message: 'Unable to retrieve student resume.'
      })
    }
  }
)


// ==========================================
// GET APPLICATIONS OF A STUDENT
// STUDENT OWNER OR ADMIN ONLY
// ==========================================

app.get(
  '/api/applications/:studentId',
  authenticateToken,
  async (req, res) => {
    try {
      const { studentId } = req.params

      if (
        req.user.role !== 'admin' &&
        req.user.id !== studentId
      ) {
        return res.status(403).json({
          message: 'You are not authorized to view these applications.'
        })
      }

      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return res.status(400).json({
          message: 'Invalid student ID.'
        })
      }

      const student = await User.findById(studentId)

      if (!student) {
        return res.status(404).json({
          message: 'Student not found.'
        })
      }

      const applications = await Application.find({
        student: studentId
      }).sort({ createdAt: -1 })

      res.status(200).json({
        message: 'Applications fetched successfully.',
        applications
      })

    } catch (error) {
      res.status(500).json({
        message: 'Unable to fetch applications.',
        error: error.message
      })
    }
  }
)

// ==========================================
// CONNECT TO MONGODB AND START SERVER
// ==========================================

const PORT = process.env.PORT || 5000

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing from .env file')
  process.exit(1)
}

// ==========================================
// INTERNSHIP MANAGEMENT
// ==========================================

// GET ALL INTERNSHIPS (PUBLIC)
app.get('/api/internships', async (req, res) => {
  try {
    const internships = await Internship.find().sort({ id: 1 })
    res.json(internships)
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch internships.' })
  }
})

// GET ONE INTERNSHIP (PUBLIC)
app.get('/api/internships/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid internship ID.' })
    }

    const internship = await Internship.findOne({ id })

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' })
    }

    res.json(internship)
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch internship.' })
  }
})

// ADMIN - GET ALL INTERNSHIPS
app.get('/api/admin/internships', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const internships = await Internship.find().sort({ id: 1 })
    res.json(internships)
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch internships.' })
  }
})

// ADMIN - ADD INTERNSHIP
app.post('/api/admin/internships', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, company, location, duration, type, stipend, description, requirements } = req.body

    if (!title || !company || !location || !duration || !type || !description) {
      return res.status(400).json({ message: 'Please provide all required fields.' })
    }

    const latest = await Internship.findOne().sort({ id: -1 })
    const nextId = latest ? latest.id + 1 : 1

    const internship = await Internship.create({
      id: nextId,
      title,
      company,
      location,
      duration,
      type,
      stipend,
      description,
      requirements: Array.isArray(requirements) ? requirements : []
    })

    res.status(201).json({
      message: 'Internship added successfully.',
      internship
    })
  } catch (error) {
    console.error('Add internship error:', error)
    res.status(500).json({ message: 'Unable to add internship.' })
  }
})

// ADMIN - UPDATE INTERNSHIP
app.put('/api/admin/internships/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid internship ID.' })
    }

    const { title, company, location, duration, type, stipend, description, requirements } = req.body

    const internship = await Internship.findOneAndUpdate(
      { id },
      {
        title,
        company,
        location,
        duration,
        type,
        stipend,
        description,
        requirements: Array.isArray(requirements) ? requirements : []
      },
      { new: true, runValidators: true }
    )

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' })
    }

    res.json({ message: 'Internship updated successfully.', internship })
  } catch (error) {
    console.error('Update internship error:', error)
    res.status(500).json({ message: 'Unable to update internship.' })
  }
})

// ADMIN - DELETE INTERNSHIP
app.delete('/api/admin/internships/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: 'Invalid internship ID.' })
    }

    const internship = await Internship.findOneAndDelete({ id })

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' })
    }

    res.json({ message: 'Internship deleted successfully.' })
  } catch (error) {
    console.error('Delete internship error:', error)
    res.status(500).json({ message: 'Unable to delete internship.' })
  }
})


mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully!')

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.log(
      'MongoDB Connection Failed:',
      error.message
    )
  })
