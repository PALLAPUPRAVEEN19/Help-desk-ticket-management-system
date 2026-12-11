const Ticket = require('../models/Ticket')

function findAll(filters) {
  return Ticket.find(filters).sort({ createdAt: -1 })
}

function create(ticketData) {
  return Ticket.create(ticketData)
}

function findById(id) {
  return Ticket.findById(id)
}

function updateStatus(id, status, accessFilter) {
  return Ticket.findOneAndUpdate(
    { _id: id, ...accessFilter },
    { $set: { status } },
    { new: true, runValidators: true },
  )
}

function updatePriority(id, priority, slaDeadline, accessFilter) {
  return Ticket.findOneAndUpdate(
    { _id: id, ...accessFilter },
    { $set: { priority, slaDeadline } },
    { new: true, runValidators: true },
  )
}

function verifyPriority(id, { priority, slaDeadline, priorityVerifiedBy, priorityVerifiedAt }) {
  return Ticket.findByIdAndUpdate(
    id,
    {
      $set: {
        priority,
        slaDeadline,
        priorityVerified: true,
        priorityVerifiedBy,
        priorityVerifiedAt,
      },
    },
    { new: true, runValidators: true },
  )
}

function addComment(id, comment, accessFilter) {
  return Ticket.findOneAndUpdate(
    { _id: id, ...accessFilter },
    { $push: { comments: comment } },
    { new: true, runValidators: true },
  )
}

async function assign(id, assignedTo) {
  const ticket = await Ticket.findById(id)
  if (!ticket) return null

  ticket.assignedTo = assignedTo
  return ticket.save()
}

module.exports = {
  addComment,
  assign,
  create,
  findAll,
  findById,
  updatePriority,
  updateStatus,
  verifyPriority,
}
