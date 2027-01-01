import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login    from './pages/Login/Login'
import NotFound from './pages/NotFound/NotFound'

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: 28 }}
        toastOptions={{ style: { background: 'transparent', boxShadow: 'none', padding: 0 } }}
      />

      <Routes>
        {/* root → /User/Login */}
        <Route path="/"           element={<Navigate to="/User/Login" replace />} />

        {/* canonical login route */}
        <Route path="/User/Login" element={<Login />} />

        {/* legacy lowercase redirect — keeps old links working */}
        <Route path="/login"      element={<Navigate to="/User/Login" replace />} />
        <Route path="/user/login" element={<Navigate to="/User/Login" replace />} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
