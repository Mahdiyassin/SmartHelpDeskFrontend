// Application settings, read from the .env files (VITE_* variables)
const appConfig = {
  appName: import.meta.env.VITE_APP_NAME || 'University Smart Helpdesk',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5099').replace(/\/$/, ''),
  // Key used to keep the access token (valid 10 days) between visits
  tokenStorageKey: 'smarthelpdesk.auth',
}

export default appConfig
