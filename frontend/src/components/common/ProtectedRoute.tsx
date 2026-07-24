import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from './LoadingSpinner'

interface Props {
  role?: string
  allowManager?: boolean
}

export default function ProtectedRoute({ role, allowManager }: Props) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) return <LoadingSpinner />
  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (role) {
    const hasRole = user?.role === role ||
      (allowManager && (user?.role === 'ROLE_MANAGER' || user?.role === 'ROLE_ADMIN'))
    if (!hasRole) {
      return <Navigate to="/" replace />
    }
  }

  return <Outlet />
}
