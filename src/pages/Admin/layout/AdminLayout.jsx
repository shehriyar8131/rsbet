import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import './AdminLayout.css'

export default function AdminLayout({ children, admin }) {
  const navigate          = useNavigate()
  const location          = useLocation()
  const [open, setOpen]   = useState(false)
  const dropRef           = useRef(null)

  // close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const logout = async () => {
    const token = localStorage.getItem('adminToken')
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
    localStorage.removeItem('adminToken')
    toast.success('Logged out successfully')
    navigate('/User/Login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <div className="al-wrap">
      {/* ── HEADER ── */}
      <header className="al-header">
        {/* Left — logo + brand (clickable → dashboard) */}
        <Link to="/Admin/Dashboard" className="al-header-brand">
          <img src="/favico.png" alt="logo" className="al-header-logo" />
          <span className="al-header-name">
            <span className="ahn-rs">Rs</span><span className="ahn-bet">Bet</span><span className="ahn-exch">Exch</span>
          </span>
        </Link>

        {/* Center — nav links */}
        <nav className="al-header-nav">
          <Link to="/Admin/Dashboard" className={`al-nav-link ${isActive('/Admin/Dashboard') ? 'al-nav-active' : ''}`}>
            <i className="bi bi-grid-fill" />
            <span>Dashboard</span>
          </Link>
          <a href="#" className="al-nav-link">
            <i className="bi bi-people-fill" />
            <span>Users</span>
          </a>
          <a href="#" className="al-nav-link">
            <i className="bi bi-bar-chart-fill" />
            <span>Bets</span>
          </a>
          <a href="#" className="al-nav-link">
            <i className="bi bi-cash-stack" />
            <span>Finance</span>
          </a>
        </nav>

        {/* Right — user dropdown */}
        <div className="al-header-right" ref={dropRef}>
          <button className="al-user-btn" onClick={() => setOpen(o => !o)}>
            <div className="al-avatar">
              <i className="bi bi-person-fill" />
            </div>
            <div className="al-user-info">
              <span className="al-uname">{admin?.username || 'Admin'}</span>
              <span className="al-urole">Owner</span>
            </div>
            <i className={`bi bi-chevron-down al-chevron ${open ? 'al-chev-open' : ''}`} />
          </button>

          {/* Dropdown menu — looks like part of header, no box feel */}
          {open && (
            <div className="al-drop">
              <div className="al-drop-info">
                <div className="al-drop-avatar">
                  <i className="bi bi-person-fill" />
                </div>
                <div>
                  <p className="al-drop-name">{admin?.username}</p>
                  <p className="al-drop-role">
                    <i className="bi bi-shield-fill-check" /> Owner
                  </p>
                </div>
              </div>

              <div className="al-drop-divider" />

              <Link
                to="/Admin/Profile"
                className="al-drop-item"
                onClick={() => setOpen(false)}
              >
                <i className="bi bi-person-circle" />
                Profile
              </Link>

              <Link
                to="/Admin/Profile"
                className="al-drop-item"
                onClick={() => setOpen(false)}
                state={{ tab: 'password' }}
              >
                <i className="bi bi-key-fill" />
                Change Password
              </Link>

              <div className="al-drop-divider" />

              <button className="al-drop-item al-drop-logout" onClick={logout}>
                <i className="bi bi-box-arrow-left" />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── PAGE CONTENT ── */}
      <main className="al-content">
        {children}
      </main>
    </div>
  )
}
