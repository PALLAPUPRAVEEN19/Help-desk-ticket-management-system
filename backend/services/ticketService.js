const mongoose = require('mongoose')
const ticketRepository = require('../repositories/ticketRepository')
const { priorities, statuses } = require('../config/ticketEnums')
const { ADMIN, EMPLOYEE, SUPPORT_STAFF } = require('../config/roles')
const userRepository = require('../repositories/userRepository')
const { canAccessTicket, getTicketAccessFilter } = require('./ticketAccess')
const { calculateSlaDeadline, formatTicketWithSla } = require('./slaService')
const HttpError = require('../middleware/HttpError')

function requireRecord(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, `${label} must be a JSON object.`)
  }
}

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'Ticket ID is invalid.')
  }
}

function validateFilter(value, allowed, label) {
  if (value && !allowed.includes(value)) {
    throw new HttpError(400, `${label} filter is invalid.`)
  }
}

async function listTickets(query, user) {
  const status = query.status || ''
  const priority = query.priority || ''
  const priorityVerified = query.priorityVerified
  validateFilter(status, statuses, 'Status')
  validateFilter(priority, priorities, 'Priority')

  const filters = {}
  if (status) filters.status = status
  if (priority) filters.priority = priority
  if (priorityVerified === 'true') filters.priorityVerified = true
  if (priorityVerified === 'false') filters.priorityVerified = false
  Object.assign(filters, getTicketAccessFilter(user))
  const tickets = await ticketRepository.findAll(filters)
  return tickets.map((ticket) => formatTicketWithSla(ticket))
}

async function createTicket(body, user) {
  if (user.role !== EMPLOYEE) throw new HttpError(403, 'Only employees can create tickets.')
  requireRecord(body, 'Ticket')
  for (const field of ['title', 'description']) {
    if (typeof body[field] !== 'string') {
      throw new HttpError(400, `${field} must be a string.`)
    }
  }

  const requestedPriority = body.priority === undefined ? 'Medium' : body.priority
  if (!priorities.includes(requestedPriority)) {
    throw new HttpError(400, 'Priority must be Low, Medium, or High.')
  }

  const ticket = await ticketRepository.create({
    title: body.title,
    description: body.description,
    raisedBy: user.name,
    requestedPriority,
    priority: requestedPriority,
    priorityVerified: false,
    priorityVerifiedBy: null,
    priorityVerifiedAt: null,
    createdBy: user._id,
    slaDeadline: null,
  })
  return formatTicketWithSla(ticket)
}

async function getTicket(id, user) {
  validateId(id)
  const ticket = await ticketRepository.findById(id)
  if (!ticket) throw new HttpError(404, 'Ticket not found.')
  if (!canAccessTicket(user, ticket)) throw new HttpError(404, 'Ticket not found.')
  return formatTicketWithSla(ticket)
}

async function changeTicketStatus(id, body, user) {
  if (![SUPPORT_STAFF, ADMIN].includes(user.role)) {
    throw new HttpError(403, 'Only support staff and admins can update ticket status.')
  }
  validateId(id)
  requireRecord(body, 'Request body')
  if (!statuses.includes(body.status)) {
    throw new HttpError(400, 'Status must be Open, In Progress, Resolved, or Closed.')
  }

  const ticket = await ticketRepository.updateStatus(id, body.status, getTicketAccessFilter(user))
  if (!ticket) throw new HttpError(404, 'Ticket not found or inaccessible.')
  return formatTicketWithSla(ticket)
}

async function verifyTicketPriority(id, body, user) {
  if (user.role !== ADMIN) {
    throw new HttpError(403, 'Only admins can verify ticket priority.')
  }
  validateId(id)
  requireRecord(body, 'Request body')
  if (!priorities.includes(body.priority)) {
    throw new HttpError(400, 'Priority must be Low, Medium, or High.')
  }

  const slaDeadline = calculateSlaDeadline(body.priority)
  const ticket = await ticketRepository.verifyPriority(id, {
    priority: body.priority,
    slaDeadline,
    priorityVerifiedBy: user._id,
    priorityVerifiedAt: new Date(),
  })
  if (!ticket) throw new HttpError(404, 'Ticket not found.')
  return formatTicketWithSla(ticket)
}

async function changeTicketPriority(id, body, user) {
  if (user.role !== ADMIN) {
    throw new HttpError(403, 'Only admins can update ticket priority.')
  }
  validateId(id)
  requireRecord(body, 'Request body')
  if (!priorities.includes(body.priority)) {
    throw new HttpError(400, 'Priority must be Low, Medium, or High.')
  }

  const existing = await ticketRepository.findById(id)
  if (!existing) throw new HttpError(404, 'Ticket not found.')
  if (!existing.priorityVerified) {
    throw new HttpError(400, 'Ticket priority must be verified before updating.')
  }

  const slaDeadline = calculateSlaDeadline(body.priority)
  const ticket = await ticketRepository.updatePriority(id, body.priority, slaDeadline, getTicketAccessFilter(user))
  if (!ticket) throw new HttpError(404, 'Ticket not found or inaccessible.')
  return formatTicketWithSla(ticket)
}

async function createTicketComment(id, body, user) {
  validateId(id)
  requireRecord(body, 'Comment')
  if (typeof body.text !== 'string' || !body.text.trim()) {
    throw new HttpError(400, 'Comment text is required.')
  }

  const ticket = await ticketRepository.addComment(id, {
    author: user.name,
    text: body.text,
  }, getTicketAccessFilter(user))
  if (!ticket) throw new HttpError(404, 'Ticket not found or inaccessible.')
  return formatTicketWithSla(ticket)
}

async function assignTicket(id, body, user) {
  if (user.role !== ADMIN) throw new HttpError(403, 'Only admins can assign tickets.')
  validateId(id)
  requireRecord(body, 'Request body')
  let assignedTo = null
  if (body.assigneeId !== null) {
    if (typeof body.assigneeId !== 'string' || !mongoose.isValidObjectId(body.assigneeId)) {
      throw new HttpError(400, 'Assignee ID is invalid.')
    }
    const assignee = await userRepository.findById(body.assigneeId)
    if (!assignee || assignee.role !== SUPPORT_STAFF) {
      throw new HttpError(400, 'Assignee must be an existing support staff user.')
    }
    assignedTo = assignee._id
  }

  const ticket = await ticketRepository.assign(id, assignedTo)
  if (!ticket) throw new HttpError(404, 'Ticket not found.')
  return formatTicketWithSla(ticket)
}

module.exports = {
  assignTicket,
  changeTicketPriority,
  changeTicketStatus,
  createTicket,
  createTicketComment,
  getTicket,
  listTickets,
  verifyTicketPriority,
}
