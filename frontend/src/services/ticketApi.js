import apiClient from './apiClient.js'

export function getTickets({ status = '', priority = '', priorityVerified = '' } = {}, config = {}) {
  const params = { status, priority }
  if (priorityVerified !== '') params.priorityVerified = priorityVerified
  return apiClient.get('/tickets', { ...config, params })
}

export function createTicket(ticket) {
  return apiClient.post('/tickets', ticket)
}

export function getTicket(id, config = {}) {
  return apiClient.get(`/tickets/${encodeURIComponent(id)}`, config)
}

export function updateTicketStatus(id, status) {
  return apiClient.patch(`/tickets/${encodeURIComponent(id)}/status`, { status })
}

export function updateTicketPriority(id, priority) {
  return apiClient.patch(`/tickets/${encodeURIComponent(id)}/priority`, { priority })
}

export function verifyTicketPriority(id, priority) {
  return apiClient.patch(`/tickets/${encodeURIComponent(id)}/verify-priority`, { priority })
}

export function assignTicket(id, assigneeId) {
  return apiClient.patch(`/tickets/${encodeURIComponent(id)}/assign`, { assigneeId })
}

export function addTicketComment(id, comment) {
  return apiClient.post(`/tickets/${encodeURIComponent(id)}/comments`, comment)
}

export default apiClient
