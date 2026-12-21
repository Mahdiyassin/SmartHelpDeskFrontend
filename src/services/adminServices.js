import apiClient from './apiClient'
import createCrudService from './crudService'
import { API } from '../config/routes'

const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined))

// KbArticlesController: list (paged), get, create, update, delete + archive / activate
export const kbArticlesService = {
  ...createCrudService(API.kbArticles),
  archive: (id) => apiClient.post(`${API.kbArticles}/${id}/archive`).then((r) => r.data),
  activate: (id) => apiClient.post(`${API.kbArticles}/${id}/activate`).then((r) => r.data),
}

// ModelRunsController
export const modelRunsService = {
  list: (modelType) => apiClient.get(API.modelRuns, { params: cleanParams({ modelType }) }).then((r) => r.data),
  create: (input) => apiClient.post(API.modelRuns, input).then((r) => r.data),
  activate: (id) => apiClient.post(`${API.modelRuns}/${id}/activate`).then((r) => r.data),
}

// AnalyticsController
export const analyticsService = {
  summary: (filters) => apiClient.get(API.analytics.summary, { params: cleanParams(filters) }).then((r) => r.data),
  models: (filters) => apiClient.get(API.analytics.models, { params: cleanParams(filters) }).then((r) => r.data),
}
