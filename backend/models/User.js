
const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  },

  college: {
    type: String,
    required: function () {
      return this.role === 'student'
    }
  },

  department: {
    type: String,
    required: function () {
      return this.role === 'student'
    }
  },

  year: {
    type: String,
    required: function () {
      return this.role === 'student'
    }
  },
  bookmarks: {
  type: [String],
  default: []
},
resume: {
  filename: {
    type: String,
    default: ''
  },
  path: {
    type: String,
    default: ''
  },
  uploadedAt: {
    type: Date,
    default: null
  }
},

  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  }

}, { timestamps: true })

const User = mongoose.model('User', userSchema)

module.exports = User
