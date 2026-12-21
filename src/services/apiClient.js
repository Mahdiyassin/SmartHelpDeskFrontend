import axios from 'axios'
import appConfig from '../config/appConfig'
import tokenStorage from './tokenStorage'

// One axios instance for the whole app: base URL, JSON, and the Bearer token on every request
const apiClient = axios.create({
  baseURL: appConfig.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// Demo mode: requests are answered in the browser by src/mocks (loaded only in this mode)
if (appConfig.useMocks) {
  apiClient.defaults.adapter = async (config) => (await import('../mocks/mockServer')).mockAdapter(config)
}

let onUnauthorized = () => {}

/** Set by the AuthProvider: what to do when the session ends (sign out). */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 on a call made with a token = the session ended (expired, disabled or locked user)
    if (error.response?.status === 401 && error.config?.headers?.Authorization) onUnauthorized()
    return Promise.reject(error)
  },
)

const toCamelCase = (key) => key.charAt(0).toLowerCase() + key.slice(1)

/**
 * Reads the backend ProblemDetails error:
 * { title, code, errors: { Field: [messages] } } → { message, code, fieldErrors: { field: message } }
 */
export function parseApiError(error) {
  if (!error.response) {
    return { message: 'Cannot reach the server. Check that the API is running.', code: 'network_error', fieldErrors: {} }
  }

  const { status, data } = error.response
  const fieldErrors = {}
  Object.entries(data?.errors ?? {}).forEach(([key, messages]) => {
    fieldErrors[toCamelCase(key)] = Array.isArray(messages) ? messages[0] : String(messages)
  })

  const defaults = {
    401: 'You are not signed in.',
    403: 'You are not allowed to do this.',
    404: 'Not found.',
    500: 'An unexpected error occurred.',
  }

  return {
    message: data?.title || defaults[status] || 'Something went wrong.',
    code: data?.code ?? null,
    status,
    fieldErrors,
  }
}

export default apiClient
