const User = require('../models/User')

function findByEmail(email, includePassword = false) {
  const query = User.findOne({ email: email.toLowerCase() })
  return includePassword ? query.select('+passwordHash +tokenVersion') : query
}

function findById(id) {
  return User.findById(id).select('+tokenVersion')
}

function findAll() {
  return User.find().select('name email role createdAt').sort({ createdAt: -1 })
}

function create(userData) {
  return User.create(userData)
}

function updateRole(id, role) {
  return User.findByIdAndUpdate(
    id,
    { $set: { role }, $inc: { tokenVersion: 1 } },
    { new: true, runValidators: true },
  )
}

function incrementTokenVersion(id) {
  return User.findByIdAndUpdate(id, { $inc: { tokenVersion: 1 } }, { new: true })
}

function countAdmins() {
  return User.countDocuments({ role: 'ADMIN' })
}

module.exports = {
  countAdmins,
  create,
  findAll,
  findByEmail,
  findById,
  incrementTokenVersion,
  updateRole,
}
