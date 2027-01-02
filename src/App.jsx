import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AdminRoute, UserRoute } from './components/PrivateRoute/PrivateRoute'

import Login          from './pages/Login/Login'
import Dashboard      from './pages/Admin/Dashboard/Dashboard'
import Profile        from './pages/Admin/Profile/Profile'
import Users          from './pages/Admin/Users/Users'
import UserView       from './pages/Admin/UserView/UserView'
import CreateUser     from './pages/Admin/CreateUser/CreateUser'
import EditUser       from './pages/Admin/EditUser/EditUser'
import CurrencyPage   from './pages/Admin/Currency/Currency'
import AnnouncementPage from './pages/Admin/Announcement/Announcement'
import UserDashboard  from './pages/User/Dashboard/UserDashboard'
import NotFound       from './pages/NotFound/NotFound'

const toastStyle = {
  style:{
    background:'rgba(6,0,18,0.96)',border:'1px solid rgba(255,212,0,0.2)',
    color:'#fff',fontFamily:'Poppins, sans-serif',fontSize:'0.84rem',
    borderRadius:'12px',padding:'12px 16px',
    boxShadow:'0 16px 40px rgba(0,0,0,0.6)',backdropFilter:'blur(20px)',
  },
  success:{
    iconTheme:{primary:'#4ade80',secondary:'rgba(6,0,18,0.96)'},
    style:{border:'1px solid rgba(74,222,128,0.3)',background:'rgba(6,0,18,0.96)'},
  },
  error:{
    iconTheme:{primary:'#ff5050',secondary:'rgba(6,0,18,0.96)'},
    style:{border:'1px solid rgba(255,80,80,0.3)',background:'rgba(6,0,18,0.96)'},
  },
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" containerStyle={{top:20,right:20}} toastOptions={toastStyle}/>

      <Routes>
        {/* ── public ── */}
        <Route path="/"            element={<Navigate to="/User/Login" replace />} />
        <Route path="/User/Login"  element={<Login />} />
        <Route path="/login"       element={<Navigate to="/User/Login" replace />} />
        <Route path="/user/login"  element={<Navigate to="/User/Login" replace />} />
        <Route path="/admin"       element={<Navigate to="/User/Login" replace />} />
        <Route path="/admin/login" element={<Navigate to="/User/Login" replace />} />

        {/* ── admin protected ── */}
        <Route path="/Admin/Dashboard"       element={<AdminRoute><Dashboard  /></AdminRoute>} />
        <Route path="/Admin/Profile"         element={<AdminRoute><Profile    /></AdminRoute>} />
        <Route path="/Admin/Users"           element={<AdminRoute><Users      /></AdminRoute>} />
        <Route path="/Admin/Users/View/:id"  element={<AdminRoute><UserView   /></AdminRoute>} />
        <Route path="/Admin/Users/Edit/:id"  element={<AdminRoute><EditUser     /></AdminRoute>} />
        <Route path="/Create/User"           element={<AdminRoute><CreateUser   /></AdminRoute>} />
        <Route path="/Admin/Add/Currency"       element={<AdminRoute><CurrencyPage     /></AdminRoute>} />
        <Route path="/Admin/Add/Announcement"   element={<AdminRoute><AnnouncementPage /></AdminRoute>} />

        {/* ── user protected ── */}
        <Route path="/User/Dashboard"        element={<UserRoute><UserDashboard /></UserRoute>} />

        {/* ── lowercase redirects ── */}
        <Route path="/admin/dashboard" element={<Navigate to="/Admin/Dashboard" replace />} />
        <Route path="/admin/profile"   element={<Navigate to="/Admin/Profile"   replace />} />
        <Route path="/admin/users"     element={<Navigate to="/Admin/Users"     replace />} />
        <Route path="/create/user"     element={<Navigate to="/Create/User"     replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
