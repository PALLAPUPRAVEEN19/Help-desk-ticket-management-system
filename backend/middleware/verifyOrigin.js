const HttpError = require('./HttpError')

function getAllowedOrigins() {
  return (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

function verifyOrigin(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !req.headers.origin) return next()
  if (!getAllowedOrigins().includes(req.headers.origin)) {
    throw new HttpError(403, 'Request origin is not allowed.')
  }
  next()
}

module.exports = { getAllowedOrigins, verifyOrigin }
