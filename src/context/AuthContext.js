import { createContext } from 'react'

// { user, token, isAuthenticated, signedOutByUser, signIn(authResponse), signOut(manual), setUser(profile) }
export const AuthContext = createContext(null)
