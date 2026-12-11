const cors = require('cors')
const cookieParser = require('cookie-parser')
const express = require('express')
const authRoutes = require('./routes/authRoutes')
const ticketRoutes = require('./routes/ticketRoutes')
const userRoutes = require('./routes/userRoutes')
const errorHandler = require('./middleware/errorHandler')
const notFound = require('./middleware/notFound')
const HttpError = require('./middleware/HttpError')
const { getAllowedOrigins, verifyOrigin } = require('./middleware/verifyOrigin')

const app = express()

app.use(cors({
  origin(origin, callback) {
    if (!origin || getAllowedOrigins().includes(origin)) return callback(null, true)
    return callback(new HttpError(403, 'Request origin is not allowed.'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())
app.use(verifyOrigin)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/tickets', ticketRoutes)
app.use(notFound)
app.use(errorHandler)

module.exports = app
