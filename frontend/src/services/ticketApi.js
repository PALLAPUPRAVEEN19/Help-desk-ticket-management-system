import axios from 'axios'

const ticketApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export function getTickets({ status = '', priority = '' } = {}, config = {}) {
  return ticketApi.get('/tickets', { ...config, params: { status, priority } })
}

export function createTicket(ticket) {
  return ticketApi.post('/tickets', ticket)
}

export function getTicket(id, config = {}) {
  return ticketApi.get(`/tickets/${encodeURIComponent(id)}`, config)
}

export function updateTicketStatus(id, status) {
  return ticketApi.patch(`/tickets/${encodeURIComponent(id)}/status`, { status })
}

export function addTicketComment(id, comment) {
  return ticketApi.post(`/tickets/${encodeURIComponent(id)}/comments`, comment)
}

export default ticketApi
