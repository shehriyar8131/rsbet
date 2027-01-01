import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login     from './pages/Login/Login'
import Dashboard from './pages/Admin/Dashboard/Dashboard'
import Profile   from './pages/Admin/Profile/Profile'
import NotFound  from './pages/NotFound/NotFound'

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        containerStyle={{ top: 20, right: 20 }}
        toastOptions={{ style: { background: 'transparent', boxShadow: 'none', padding: 0 } }}
      />

      <Routes>
        <Route path="/"            element={<Navigate to="/User/Login" replace />} />
        <Route path="/User/Login"  element={<Login />} />
        <Route path="/login"       element={<Navigate to="/User/Login" replace />} />
        <Route path="/user/login"  element={<Navigate to="/User/Login" replace />} />
        <Route path="/admin"       element={<Navigate to="/User/Login" replace />} />
        <Route path="/admin/login" element={<Navigate to="/User/Login" replace />} />

        {/* Admin */}
        <Route path="/Admin/Dashboard" element={<Dashboard />} />
        <Route path="/Admin/Profile"   element={<Profile />} />

        {/* legacy lowercase */}
        <Route path="/admin/dashboard" element={<Navigate to="/Admin/Dashboard" replace />} />
        <Route path="/admin/profile"   element={<Navigate to="/Admin/Profile"   replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
