import { Navigate } from 'react-router-dom'

/* Admin protected route — needs adminToken */
export function AdminRoute({ children }) {
  const token = localStorage.getItem('adminToken')
  return token ? children : <Navigate to="/User/Login" replace />
}

/* User protected route — needs userToken */
export function UserRoute({ children }) {
  const token = localStorage.getItem('userToken')
  return token ? children : <Navigate to="/User/Login" replace />
}
