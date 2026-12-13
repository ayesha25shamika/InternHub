
const mongoose = require('mongoose')

const internshipSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },

  company: {
    type: String,
    required: true,
    trim: true
  },

  location: {
    type: String,
    required: true,
    trim: true
  },

  duration: {
    type: String,
    required: true
  },

  type: {
    type: String,
    required: true
  },

  stipend: {
    type: String,
    default: 'Not specified'
  },

  description: {
    type: String,
    required: true
  },

  requirements: {
    type: [String],
    default: []
  }

}, {
  timestamps: true
})

const Internship = mongoose.model(
  'Internship',
  internshipSchema
)

module.exports = Internship
