import apiClient from './apiClient.js'

export function getTickets({ status = '', priority = '' } = {}, config = {}) {
  return apiClient.get('/tickets', { ...config, params: { status, priority } })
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

export function assignTicket(id, assigneeId) {
  return apiClient.patch(`/tickets/${encodeURIComponent(id)}/assign`, { assigneeId })
}

export function addTicketComment(id, comment) {
  return apiClient.post(`/tickets/${encodeURIComponent(id)}/comments`, comment)
}

export default apiClient
