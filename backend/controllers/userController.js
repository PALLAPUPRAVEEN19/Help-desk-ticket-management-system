const userService = require('../services/userService')

async function listUsers(_req, res) {
  const users = await userService.listUsers()
  res.json(users)
}

async function changeRole(req, res) {
  const user = await userService.changeUserRole(
    req.params.id,
    req.body?.role,
    req.user._id,
  )
  res.json({ user })
}

module.exports = { changeRole, listUsers }
