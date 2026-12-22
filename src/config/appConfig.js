// Application settings, read from the .env files (VITE_* variables)
const appConfig = {
  appName: import.meta.env.VITE_APP_NAME || 'University Smart Helpdesk',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || 'https://localhost:7151/').replace(/\/$/, ''),
  // true: the app runs on labeled synthetic data in the browser (no backend needed), see src/mocks
  useMocks: import.meta.env.VITE_USE_MOCKS === 'false',
  // Key used to keep the access token (valid 10 days) between visits
  tokenStorageKey: 'smarthelpdesk.auth',
}

export default appConfig
