const authService = require('../services/authService')

function setSessionCookie(res, token) {
  const { exp } = require('jsonwebtoken').decode(token)
  res.cookie('helpdesk_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: Math.max(0, exp * 1000 - Date.now()),
  })
}

async function register(req, res) {
  const { user, token } = await authService.registerEmployee(req.body)
  setSessionCookie(res, token)
  res.status(201).json({ user })
}

async function login(req, res) {
  const { user, token } = await authService.login(req.body?.email, req.body?.password)
  setSessionCookie(res, token)
  res.json({ user })
}

function currentUser(req, res) {
  res.json({ user: req.user })
}

async function logout(req, res) {
  await authService.revokeSession(req.user._id)
  res.clearCookie('helpdesk_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })
  res.json({ message: 'Logged out.' })
}

module.exports = { currentUser, login, logout, register }
