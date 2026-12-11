const express = require('express')
const ticketController = require('../controllers/ticketController')
const { ADMIN, EMPLOYEE } = require('../config/roles')
const { authenticate, authorize } = require('../middleware/authenticate')

const router = express.Router()

router.use(authenticate)
router.get('/', ticketController.listTickets)
router.post('/', authorize(EMPLOYEE), ticketController.createTicket)
router.get('/:id', ticketController.getTicket)
router.patch('/:id/status', ticketController.updateTicketStatus)
router.patch('/:id/verify-priority', authorize(ADMIN), ticketController.verifyTicketPriority)
router.patch('/:id/priority', authorize(ADMIN), ticketController.updateTicketPriority)
router.patch('/:id/assign', authorize(ADMIN), ticketController.assignTicket)
router.post('/:id/comments', ticketController.addTicketComment)

module.exports = router
