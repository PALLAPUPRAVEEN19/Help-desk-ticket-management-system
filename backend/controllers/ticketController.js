const ticketService = require('../services/ticketService')

async function listTickets(req, res) {
  const tickets = await ticketService.listTickets(req.query, req.user)
  res.json(tickets)
}

async function createTicket(req, res) {
  const ticket = await ticketService.createTicket(req.body, req.user)
  res.status(201).json(ticket)
}

async function getTicket(req, res) {
  const ticket = await ticketService.getTicket(req.params.id, req.user)
  res.json(ticket)
}

async function updateTicketStatus(req, res) {
  const ticket = await ticketService.changeTicketStatus(req.params.id, req.body, req.user)
  res.json(ticket)
}

async function addTicketComment(req, res) {
  const ticket = await ticketService.createTicketComment(req.params.id, req.body, req.user)
  res.status(201).json(ticket)
}

async function updateTicketPriority(req, res) {
  const ticket = await ticketService.changeTicketPriority(req.params.id, req.body, req.user)
  res.json(ticket)
}

async function verifyTicketPriority(req, res) {
  const ticket = await ticketService.verifyTicketPriority(req.params.id, req.body, req.user)
  res.json(ticket)
}

async function assignTicket(req, res) {
  const ticket = await ticketService.assignTicket(req.params.id, req.body, req.user)
  res.json(ticket)
}

module.exports = {
  addTicketComment,
  assignTicket,
  createTicket,
  getTicket,
  listTickets,
  updateTicketPriority,
  updateTicketStatus,
  verifyTicketPriority,
}
