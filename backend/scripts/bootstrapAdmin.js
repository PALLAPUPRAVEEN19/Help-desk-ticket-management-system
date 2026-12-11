require('dotenv').config()

const mongoose = require('mongoose')
const authService = require('../services/authService')
const { getJwtSecret } = require('../config/jwt')
const connectDatabase = require('../config/database')

async function main() {
  getJwtSecret()
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running the bootstrap command.')
  }

  await connectDatabase()
  await authService.createBootstrapAdmin(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD)
  console.log('Created initial ADMIN account.')
}

main()
  .catch((error) => {
    if (error.statusCode === 409) {
      console.error('Admin bootstrap refused: an ADMIN account or bootstrap email already exists.')
    } else if (error.statusCode === 400) {
      console.error(`Admin bootstrap failed: ${error.message}`)
    } else {
      console.error('Admin bootstrap failed. Check the environment configuration and MongoDB connectivity.')
    }
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
