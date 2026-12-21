import apiClient from './apiClient'
import { API } from '../config/routes'

// Removes empty filters so the query string only has real values
const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined))

// UsersController (SuperAdmin / Admin)
const usersService = {
  list: (filters) => apiClient.get(API.users.list, { params: cleanParams(filters) }).then((r) => r.data),
  getById: (id) => apiClient.get(API.users.byId(id)).then((r) => r.data),
  invite: (input) => apiClient.post(API.users.invite, input).then((r) => r.data),
  resendInvitation: (id) => apiClient.post(API.users.resendInvitation(id)).then((r) => r.data),
  update: (id, input) => apiClient.put(API.users.byId(id), input).then((r) => r.data),
  activate: (id) => apiClient.patch(API.users.activate(id)).then((r) => r.data),
  deactivate: (id) => apiClient.patch(API.users.deactivate(id)).then((r) => r.data),
  unlock: (id) => apiClient.patch(API.users.unlock(id)).then((r) => r.data),
  remove: (id) => apiClient.delete(API.users.byId(id)),
}

export default usersService
