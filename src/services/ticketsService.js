import apiClient from './apiClient'
import { API } from '../config/routes'

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined && value !== false))

/** multipart/form-data body: text fields + files (the backend binds "Files"). */
const toFormData = (fields, files = []) => {
  const form = new FormData()
  Object.entries(fields).forEach(([key, value]) => form.append(key, value))
  files.forEach((file) => form.append('files', file))
  return form
}

// TicketsController (student)
const ticketsService = {
  listMine: (filters) => apiClient.get(API.tickets.list, { params: cleanParams(filters) }).then((r) => r.data),
  getMine: (id) => apiClient.get(API.tickets.byId(id)).then((r) => r.data),
  create: ({ subject, description, files }) =>
    apiClient.post(API.tickets.list, toFormData({ subject, description }, files), { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  addMessage: (id, body) => apiClient.post(API.tickets.messages(id), { body }).then((r) => r.data),
  addAttachments: (id, files) =>
    apiClient.post(API.tickets.attachments(id), toFormData({}, files), { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  resolve: (id) => apiClient.post(API.tickets.resolve(id)).then((r) => r.data),
}

// AgentTicketsController (support staff)
export const agentService = {
  queue: (filters) => apiClient.get(API.agent.queue, { params: cleanParams(filters) }).then((r) => r.data),
  agents: (teamId) => apiClient.get(API.agent.agents, { params: cleanParams({ teamId }) }).then((r) => r.data),
  getTicket: (id) => apiClient.get(API.agent.ticket(id)).then((r) => r.data),
  claim: (id) => apiClient.post(API.agent.claim(id)).then((r) => r.data),
  reply: (id, input) => apiClient.post(API.agent.reply(id), input).then((r) => r.data),
  correctCategory: (id, categoryId) => apiClient.put(API.agent.category(id), { categoryId }).then((r) => r.data),
  correctUrgency: (id, urgencyId) => apiClient.put(API.agent.urgency(id), { urgencyId }).then((r) => r.data),
  reassign: (id, input) => apiClient.post(API.agent.reassign(id), input).then((r) => r.data),
  close: (id) => apiClient.post(API.agent.close(id)).then((r) => r.data),
  refreshSuggestion: (id) => apiClient.post(API.agent.suggestion(id)).then((r) => r.data),
  rateSuggestion: (id, suggestionId, input) => apiClient.post(API.agent.feedback(id, suggestionId), input).then((r) => r.data),
}

/** Downloads a ticket file with the access token and saves it under its original name. */
export async function downloadAttachment(attachment) {
  const response = await apiClient.get(API.attachment(attachment.id), { responseType: 'blob' })
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = attachment.fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default ticketsService
