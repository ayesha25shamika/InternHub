
const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  internshipId: {
    type: Number,
    required: true
  },

  internshipTitle: {
    type: String,
    required: true
  },

  company: {
    type: String,
    required: true
  },

  coverLetter: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending'
  }

}, { timestamps: true })

const Application = mongoose.model(
  'Application',
  applicationSchema
)

module.exports = Application
