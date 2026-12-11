const SLA_HOURS_BY_PRIORITY = {
  Low: 48,
  Medium: 24,
  High: 4,
}

const SLA_EXEMPT_STATUSES = ['Resolved', 'Closed']

function getSlaHours(priority) {
  return SLA_HOURS_BY_PRIORITY[priority] ?? null
}

function calculateSlaDeadline(priority, fromDate = new Date()) {
  const hours = getSlaHours(priority)
  if (hours === null) return null

  const baseTime = fromDate instanceof Date ? fromDate : new Date(fromDate)
  if (Number.isNaN(baseTime.getTime())) return null

  return new Date(baseTime.getTime() + hours * 60 * 60 * 1000)
}

function isTicketOverdue(ticket, now = new Date()) {
  if (!ticket || !ticket.slaDeadline) return false
  if (ticket.priorityVerified === false) return false
  if (SLA_EXEMPT_STATUSES.includes(ticket.status)) return false

  const deadline = new Date(ticket.slaDeadline)
  const current = now instanceof Date ? now : new Date(now)
  if (Number.isNaN(deadline.getTime()) || Number.isNaN(current.getTime())) return false

  return current.getTime() > deadline.getTime()
}

function formatTicketWithSla(ticket, now = new Date()) {
  if (!ticket) return ticket
  const plainTicket = typeof ticket.toObject === 'function' ? ticket.toObject() : { ...ticket }
  return {
    ...plainTicket,
    isOverdue: isTicketOverdue(plainTicket, now),
  }
}

module.exports = {
  SLA_EXEMPT_STATUSES,
  SLA_HOURS_BY_PRIORITY,
  calculateSlaDeadline,
  formatTicketWithSla,
  getSlaHours,
  isTicketOverdue,
}
