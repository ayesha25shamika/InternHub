
const mongoose = require('mongoose')
const dotenv = require('dotenv')
const Internship = require('./models/Internship')

dotenv.config()

const internships = [
  {
    id: 1,
    title: 'Frontend Developer Intern',
    company: 'Tech Solutions',
    location: 'Remote',
    duration: '3 Months',
    type: 'Web Development',
    stipend: '₹10,000/month',
    description: 'Work with React and modern frontend technologies to build user-friendly applications.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React']
  },
  {
    id: 2,
    title: 'Java Developer Intern',
    company: 'CodeWorks',
    location: 'Chennai',
    duration: '2 Months',
    type: 'Software Development',
    stipend: 'Not specified',
    description: 'Learn Java programming and develop software applications.',
    requirements: ['Java', 'OOP concepts', 'Problem solving']
  },
  {
    id: 3,
    title: 'Embedded Systems Intern',
    company: 'ElectroTech',
    location: 'Bangalore',
    duration: '3 Months',
    type: 'Electronics',
    stipend: '₹12,000/month',
    description: 'Work with embedded systems and microcontroller-based projects.',
    requirements: ['C programming', 'Microcontrollers', 'Digital electronics']
  },
  {
    id: 4,
    title: 'Data Analyst Intern',
    company: 'DataSphere',
    location: 'Remote',
    duration: '2 Months',
    type: 'Data Analytics',
    stipend: '₹8,000/month',
    description: 'Analyze datasets and prepare useful reports.',
    requirements: ['Excel', 'SQL', 'Data analysis']
  },
  {
    id: 5,
    title: 'UI/UX Design Intern',
    company: 'Creative Studio',
    location: 'Madurai',
    duration: '1 Month',
    type: 'Design',
    stipend: 'Not specified',
    description: 'Create user-friendly interfaces and design prototypes.',
    requirements: ['UI design', 'UX principles', 'Figma']
  },
  {
    id: 6,
    title: 'Python Developer Intern',
    company: 'Innovate Labs',
    location: 'Coimbatore',
    duration: '3 Months',
    type: 'Programming',
    stipend: 'Not specified',
    description: 'Develop applications using Python.',
    requirements: ['Python', 'Programming fundamentals']
  }
]

async function seedInternships() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('MongoDB Connected')

    await Internship.deleteMany({})
    await Internship.insertMany(internships)

    console.log('Six internships added successfully!')

    await mongoose.disconnect()
  } catch (error) {
    console.error('Seeding failed:', error)
    await mongoose.disconnect()
    process.exit(1)
  }
}

seedInternships()
