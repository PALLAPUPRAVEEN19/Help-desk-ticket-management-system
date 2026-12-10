require('dotenv').config()

const app = require('./app')
const connectDatabase = require('./config/database')
const { getJwtSecret } = require('./config/jwt')

const port = Number(process.env.PORT) || 5000

async function startServer() {
  getJwtSecret()
  await connectDatabase()
  app.listen(port, () => {
    console.log(`Helpdesk API listening on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start the Helpdesk API:', error.message)
  process.exitCode = 1
})
