import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login      from './pages/Login/Login'
import NotFound   from './pages/NotFound/NotFound'
import AdminLogin from './pages/Admin/AdminLogin/AdminLogin'
import Dashboard  from './pages/Admin/Dashboard/Dashboard'

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: 28 }}
        toastOptions={{ style: { background: 'transparent', boxShadow: 'none', padding: 0 } }}
      />

      <Routes>
        {/* ── User Routes ── */}
        <Route path="/"           element={<Navigate to="/User/Login" replace />} />
        <Route path="/User/Login" element={<Login />} />
        <Route path="/login"      element={<Navigate to="/User/Login" replace />} />
        <Route path="/user/login" element={<Navigate to="/User/Login" replace />} />

        {/* ── Admin Routes ── */}
        <Route path="/admin"           element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login"     element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />

        {/* ── 404 ── */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
