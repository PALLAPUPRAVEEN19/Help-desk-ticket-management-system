const express = require('express')
const userController = require('../controllers/userController')
const { ADMIN } = require('../config/roles')
const { authenticate, authorize } = require('../middleware/authenticate')

const router = express.Router()

router.use(authenticate, authorize(ADMIN))
router.get('/', userController.listUsers)
router.patch('/:id/role', userController.changeRole)

module.exports = router
