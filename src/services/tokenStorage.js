import appConfig from '../config/appConfig'

// Saved session: { accessToken, expiresAt, user }. Expired sessions are ignored.
const tokenStorage = {
  load() {
    try {
      const session = JSON.parse(localStorage.getItem(appConfig.tokenStorageKey))
      if (session?.accessToken && new Date(session.expiresAt) > new Date()) return session
      localStorage.removeItem(appConfig.tokenStorageKey)
    } catch {
      // corrupted or unavailable storage: signed out
    }
    return null
  },

  save(session) {
    try {
      if (session) localStorage.setItem(appConfig.tokenStorageKey, JSON.stringify(session))
      else localStorage.removeItem(appConfig.tokenStorageKey)
    } catch {
      // storage unavailable
    }
  },

  getToken() {
    return this.load()?.accessToken ?? null
  },
}

export default tokenStorage
