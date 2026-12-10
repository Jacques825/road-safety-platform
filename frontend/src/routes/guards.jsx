import { Navigate, Outlet, useLocation } from 'react-router'
import { Spinner } from '../components/ui/Feedback'
import { useAuth } from '../context/AuthContext'

export function RequireAuth() {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function RequireInstructor() {
  const { ready, isInstructor, user } = useAuth()
  const location = useLocation()
  if (!ready) return <Spinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!isInstructor) return <Navigate to="/app" replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { isAdmin } = useAuth()
  return isAdmin ? <Outlet /> : <Navigate to="/manage" replace />
}

/** Login and registration pages: signed-in users go straight to their dashboard. */
export function GuestOnly() {
  const { user, ready } = useAuth()
  if (!ready) return <Spinner />
  return user ? <Navigate to="/app" replace /> : <Outlet />
}
