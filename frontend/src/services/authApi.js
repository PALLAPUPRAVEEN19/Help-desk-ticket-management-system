import apiClient from './apiClient.js'

export function register(credentials) {
  return apiClient.post('/auth/register', credentials)
}

export function login(credentials) {
  return apiClient.post('/auth/login', credentials)
}

export function logout() {
  return apiClient.post('/auth/logout')
}

export function getCurrentUser() {
  return apiClient.get('/auth/me')
}
