import apiClient from './apiClient'
import { API } from '../config/routes'

// AuthController (anonymous endpoints)
const authService = {
  login: (input) => apiClient.post(API.auth.login, input).then((r) => r.data),
  register: (input) => apiClient.post(API.auth.register, input).then((r) => r.data),
  forgotPassword: (input) => apiClient.post(API.auth.forgotPassword, input).then((r) => r.data),
  resetPassword: (input) => apiClient.post(API.auth.resetPassword, input).then((r) => r.data),
  getInvitation: (token) => apiClient.get(API.auth.invitation, { params: { token } }).then((r) => r.data),
  acceptInvitation: (input) => apiClient.post(API.auth.acceptInvitation, input).then((r) => r.data),
}

export default authService
