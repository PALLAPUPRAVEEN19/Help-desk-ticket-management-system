const mongoose = require('mongoose')
const userRepository = require('../repositories/userRepository')
const { all: roles, ADMIN } = require('../config/roles')
const HttpError = require('../middleware/HttpError')

async function listUsers() {
  return userRepository.findAll()
}

async function changeUserRole(id, role, currentAdminId) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'User ID is invalid.')
  if (!roles.includes(role)) throw new HttpError(400, 'Role is invalid.')

  const user = await userRepository.findById(id)
  if (!user) throw new HttpError(404, 'User not found.')
  if (String(user._id) === String(currentAdminId) && role !== ADMIN) {
    throw new HttpError(400, 'You cannot remove your own admin role.')
  }
  if (user.role === ADMIN && role !== ADMIN && await userRepository.countAdmins() <= 1) {
    throw new HttpError(400, 'The last admin cannot be demoted.')
  }

  return userRepository.updateRole(id, role)
}

module.exports = { changeUserRole, listUsers }
