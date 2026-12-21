import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import tokenStorage from '../services/tokenStorage'
import { setUnauthorizedHandler } from '../services/apiClient'

/** Keeps the signed-in user and the access token (no refresh token; the token lasts 10 days). */
export default function AuthProvider({ children }) {
  const [session, setSession] = useState(() => tokenStorage.load())
  // true after the user pressed "Sign out" (the next sign-in starts on the home page, not on the last page)
  const [signedOutByUser, setSignedOutByUser] = useState(false)

  const signIn = useCallback((authResponse) => {
    const next = { accessToken: authResponse.accessToken, expiresAt: authResponse.expiresAt, user: authResponse.user }
    tokenStorage.save(next)
    setSignedOutByUser(false)
    setSession(next)
  }, [])

  /** manual = the user pressed "Sign out"; otherwise the session ended (expired, disabled or locked account). */
  const signOut = useCallback((manual = false) => {
    tokenStorage.save(null)
    setSignedOutByUser(manual === true)
    setSession(null)
  }, [])

  const setUser = useCallback((user) => {
    setSession((current) => {
      if (!current) return current
      const next = { ...current, user }
      tokenStorage.save(next)
      return next
    })
  }, [])

  // The backend answers 401 when the token expired or the user was disabled/locked: sign out
  useEffect(() => {
    setUnauthorizedHandler(() => signOut(false))
  }, [signOut])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.accessToken ?? null,
      isAuthenticated: !!session,
      signedOutByUser,
      signIn,
      signOut,
      setUser,
    }),
    [session, signedOutByUser, signIn, signOut, setUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
