const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userRepository = require('../repositories/userRepository')
const { EMPLOYEE } = require('../config/roles')
const { getJwtExpiration, getJwtSecret } = require('../config/jwt')
const HttpError = require('../middleware/HttpError')

const bcryptRounds = 12

function validateEmail(email) {
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new HttpError(400, 'Enter a valid email address.')
  }
  return email.trim().toLowerCase()
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'Password must be at least 8 characters and no more than 72 bytes.')
  }
}

function issueToken(user) {
  const secret = getJwtSecret()
  return jwt.sign(
    { sub: String(user._id), tokenVersion: user.tokenVersion || 0 },
    secret,
    { expiresIn: getJwtExpiration() },
  )
}

async function revokeSession(userId) {
  await userRepository.incrementTokenVersion(userId)
}

function hashPassword(password) {
  return bcrypt.hash(password, bcryptRounds)
}

async function registerEmployee(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Registration details must be a JSON object.')
  }
  if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 120) {
    throw new HttpError(400, 'Name is required and must be no more than 120 characters.')
  }

  const email = validateEmail(body.email)
  validatePassword(body.password)
  const passwordHash = await hashPassword(body.password)
  const user = await userRepository.create({
    name: body.name.trim(),
    email,
    passwordHash,
    role: EMPLOYEE,
  })

  return { token: issueToken(user), user }
}

async function login(emailInput, password) {
  const email = validateEmail(emailInput)
  if (typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Email and password are required.')
  }

  const user = await userRepository.findByEmail(email, true)
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.')
  }

  return { token: issueToken(user), user }
}

async function createBootstrapAdmin(emailInput, password) {
  const email = validateEmail(emailInput)
  validatePassword(password)
  if (await userRepository.countAdmins()) {
    throw new HttpError(409, 'An admin account already exists; bootstrap is a one-time command.')
  }

  const existingUser = await userRepository.findByEmail(email)
  if (existingUser) throw new HttpError(409, 'A user with this email already exists.')

  const passwordHash = await hashPassword(password)
  return userRepository.create({
    name: email.split('@')[0],
    email,
    passwordHash,
    role: 'ADMIN',
  })
}

module.exports = {
  createBootstrapAdmin,
  hashPassword,
  issueToken,
  login,
  registerEmployee,
  revokeSession,
  validateEmail,
  validatePassword,
}
