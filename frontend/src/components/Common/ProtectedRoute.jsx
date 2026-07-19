import { Navigate, useLocation } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'

export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user } = useAppContext()
  const location = useLocation()

  if (!isAuthenticated) {
    const redirectPath = requiredRole === 'admin' ? '/admin/login' : '/login'
    return <Navigate to={redirectPath} replace state={{ from: location }} />
  }

  if (requiredRole && user?.role !== requiredRole) {
    const fallbackPath = user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'
    return <Navigate to={fallbackPath} replace />
  }

  return children
}
