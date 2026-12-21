import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../context/useAuth'
import { ROUTES } from '../config/routes'
import { hasAnyRole } from '../config/roles'

/** Signed-in users only; with "roles", only those roles (others go to /forbidden). */
export default function ProtectedRoute({ roles }) {
  const { user, isAuthenticated, signedOutByUser } = useAuth()
  const location = useLocation()

  // Remember the page only when the session ended by itself, so the user comes back to it after signing in
  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace state={signedOutByUser ? undefined : { from: location }} />
  if (roles && !hasAnyRole(user, roles)) return <Navigate to={ROUTES.forbidden} replace />

  return <Outlet />
}
