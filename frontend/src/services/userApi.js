import apiClient from './apiClient.js'

export function getUsers(config = {}) {
  return apiClient.get('/users', config)
}

export function updateUserRole(id, role) {
  return apiClient.patch(`/users/${encodeURIComponent(id)}/role`, { role })
}
