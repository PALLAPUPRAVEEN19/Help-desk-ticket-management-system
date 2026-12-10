export function getTicketId(ticket) {
  return ticket?._id ?? ticket?.id
}

export function getTicketList(data) {
  const tickets = Array.isArray(data) ? data : data?.tickets
  if (!Array.isArray(tickets)) {
    throw new TypeError('Ticket list response must be an array or include a tickets array.')
  }
  if (tickets.some((ticket) => {
    const id = getTicketId(ticket)
    return !ticket || typeof ticket !== 'object' || (typeof id !== 'string' && typeof id !== 'number') || String(id).trim() === ''
  })) {
    throw new TypeError('Ticket list response contains a ticket without a valid ID.')
  }
  return tickets
}

export function getTicketRecord(data) {
  const ticket = data?.ticket || data
  if (!ticket || typeof ticket !== 'object' || Array.isArray(ticket)) {
    throw new TypeError('Ticket response did not contain a valid ticket.')
  }
  return ticket
}

export function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function getErrorMessage(error) {
  const serverMessage = error.response?.data?.message
  if (typeof serverMessage === 'string' && serverMessage.trim()) return serverMessage
  if (typeof error.message === 'string' && error.message.trim()) return error.message
  return 'Something went wrong.'
}
