const { ADMIN, EMPLOYEE, SUPPORT_STAFF } = require('../config/roles')

function sameId(left, right) {
  return left != null && right != null && String(left._id || left) === String(right._id || right)
}

function canAccessTicket(user, ticket) {
  if (user.role === ADMIN) return true
  if (user.role === EMPLOYEE) {
    if (sameId(ticket.createdBy, user._id)) return true
    return !ticket.createdBy
      && typeof user.email === 'string'
      && ticket.raisedBy?.trim().toLowerCase() === user.email.toLowerCase()
  }
  return user.role === SUPPORT_STAFF && sameId(ticket.assignedTo, user._id)
}

function getTicketAccessFilter(user) {
  if (user.role === ADMIN) return {}
  if (user.role === SUPPORT_STAFF) return { assignedTo: user._id }
  if (user.role === EMPLOYEE) {
    return {
      $or: [
        { createdBy: user._id },
        { createdBy: { $exists: false }, raisedBy: user.email },
      ],
    }
  }
  return { _id: null }
}

module.exports = { canAccessTicket, getTicketAccessFilter, sameId }
