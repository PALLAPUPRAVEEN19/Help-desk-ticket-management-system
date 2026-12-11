const test = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')

process.env.JWT_SECRET = 'test-secret-that-is-at-least-thirty-two-characters'
process.env.JWT_EXPIRES_IN = '15m'

const authService = require('../services/authService')
const { authenticate, authorize } = require('../middleware/authenticate')
const { ADMIN, EMPLOYEE } = require('../config/roles')

test('bcrypt stores a password hash and verifies only the original password', async () => {
  const password = 'correct-horse-battery-staple'
  const hash = await authService.hashPassword(password)

  assert.notEqual(hash, password)
  assert.equal(await require('bcrypt').compare(password, hash), true)
  assert.equal(await require('bcrypt').compare('incorrect-password', hash), false)
})

test('JWT contains the user ID and configured expiry', () => {
  const token = authService.issueToken({ _id: '507f1f77bcf86cd799439011' })
  const payload = jwt.verify(token, process.env.JWT_SECRET)

  assert.equal(payload.sub, '507f1f77bcf86cd799439011')
  assert.equal(payload.tokenVersion, 0)
  assert.equal(payload.exp - payload.iat, 15 * 60)
})

test('rejects invalid email and short passwords', () => {
  assert.throws(() => authService.validateEmail('not-an-email'), { statusCode: 400 })
  assert.throws(() => authService.validatePassword('short'), { statusCode: 400 })
})

test('authentication rejects a malformed session cookie', async () => {
  await assert.rejects(
    authenticate({ cookies: { helpdesk_token: 'invalid-token' } }, {}, () => {}),
    { statusCode: 401 },
  )
})

test('role middleware allows admins and rejects employees from admin routes', () => {
  let allowed = false
  authorize(ADMIN)({ user: { role: ADMIN } }, {}, () => { allowed = true })
  assert.equal(allowed, true)
  assert.throws(
    () => authorize(ADMIN)({ user: { role: EMPLOYEE } }, {}, () => {}),
    { statusCode: 403 },
  )
})
