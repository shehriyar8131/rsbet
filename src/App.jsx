import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login     from './pages/Login/Login'
import Dashboard from './pages/Admin/Dashboard/Dashboard'
import NotFound  from './pages/NotFound/NotFound'

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: 28 }}
        toastOptions={{ style: { background: 'transparent', boxShadow: 'none', padding: 0 } }}
      />

      <Routes>
        {/* ── Login — user + admin both here ── */}
        <Route path="/"            element={<Navigate to="/User/Login" replace />} />
        <Route path="/User/Login"  element={<Login />} />
        <Route path="/login"       element={<Navigate to="/User/Login" replace />} />
        <Route path="/user/login"  element={<Navigate to="/User/Login" replace />} />
        <Route path="/admin/login" element={<Navigate to="/User/Login" replace />} />
        <Route path="/admin"       element={<Navigate to="/User/Login" replace />} />

        {/* ── Admin Dashboard ── */}
        <Route path="/admin/dashboard" element={<Dashboard />} />

        {/* ── 404 ── */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
