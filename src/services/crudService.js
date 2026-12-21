import apiClient from './apiClient'

// Removes empty filters so the query string only has real values
const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined))

/** Standard calls of a master data controller: list, lookup, getById, create, update, remove. */
export default function createCrudService(baseUrl) {
  return {
    list: (filters) => apiClient.get(baseUrl, { params: cleanParams(filters) }).then((r) => r.data),
    lookup: () => apiClient.get(`${baseUrl}/lookup`).then((r) => r.data),
    getById: (id) => apiClient.get(`${baseUrl}/${id}`).then((r) => r.data),
    create: (input) => apiClient.post(baseUrl, input).then((r) => r.data),
    update: (id, input) => apiClient.put(`${baseUrl}/${id}`, input).then((r) => r.data),
    remove: (id) => apiClient.delete(`${baseUrl}/${id}`),
  }
}
