const jwt = require('jsonwebtoken')
const userRepository = require('../repositories/userRepository')
const { getJwtSecret } = require('../config/jwt')
const HttpError = require('./HttpError')

async function authenticate(req, _res, next) {
  const token = req.cookies?.helpdesk_token
  if (!token) throw new HttpError(401, 'Authentication is required.')

  let payload
  try {
    payload = jwt.verify(token, getJwtSecret())
  } catch {
    throw new HttpError(401, 'Your session is invalid or has expired. Please sign in again.')
  }

  const user = await userRepository.findById(payload.sub)
  if (!user) throw new HttpError(401, 'Your account is no longer available.')
  if (payload.tokenVersion !== user.tokenVersion) {
    throw new HttpError(401, 'Your session has been revoked. Please sign in again.')
  }

  req.user = user
  next()
}

function authorize(...roles) {
  return function requireRole(req, _res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'You do not have permission to perform this action.')
    }
    next()
  }
}

module.exports = { authenticate, authorize }
