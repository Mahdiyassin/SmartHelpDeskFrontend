import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../context/useAuth'
import { ROUTES } from '../config/routes'

/** Sign-in / register pages: a signed-in user goes to the page they asked for, or the home page. */
export default function GuestRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (isAuthenticated) return <Navigate to={location.state?.from?.pathname || ROUTES.home} replace />
  return <Outlet />
}
