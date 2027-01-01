import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import './AdminLayout.css'

export default function AdminLayout({ children, admin }) {
  const navigate        = useNavigate()
  const location        = useLocation()
  const [open, setOpen] = useState(false)
  const dropRef         = useRef(null)

  useEffect(() => {
    const fn = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const logout = async () => {
    const token = localStorage.getItem('adminToken')
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      })
    } catch {}
    localStorage.removeItem('adminToken')
    toast.success('Logged out successfully')
    navigate('/User/Login')
  }

  const at = (path) => location.pathname === path

  const navLinks = [
    { to: '/Admin/Dashboard', icon: 'bi-grid-fill',      label: 'Dashboard' },
    { to: '/Admin/Users',     icon: 'bi-people-fill',    label: 'Users'     },
    { to: '#',                icon: 'bi-bar-chart-fill', label: 'Bets'      },
    { to: '#',                icon: 'bi-cash-stack',     label: 'Finance'   },
  ]

  return (
    <div className="al-wrap">

      {/* ══ HEADER ══ */}
      <header className="al-header">

        {/* brand */}
        <Link to="/Admin/Dashboard" className="al-brand">
          <img src="/favico.png" alt="" className="al-brand-logo" />
          <span className="al-brand-txt">
            <span className="al-b1">Rs</span><span className="al-b2">Bet</span><span className="al-b3">Exch</span>
          </span>
        </Link>

        {/* spacer */}
        <div style={{ flex: 1 }} />

        {/* right — user */}
        <div className="al-right" ref={dropRef}>
          <button className="al-user-btn" onClick={() => setOpen(o => !o)}>
            <span className="al-avatar"><i className="bi bi-person-fill" /></span>
            <span className="al-uinfo">
              <span className="al-uname">{admin?.username || 'Admin'}</span>
              <span className="al-urole">Owner</span>
            </span>
            <i className={`bi bi-chevron-down al-arrow ${open ? 'al-arrow--up' : ''}`} />
          </button>

          {open && (
            <div className="al-drop">
              <div className="al-drop-head">
                <span className="al-drop-av"><i className="bi bi-person-fill" /></span>
                <span className="al-drop-meta">
                  <span className="al-drop-uname">{admin?.username}</span>
                  <span className="al-drop-role"><i className="bi bi-shield-fill-check" /> Owner</span>
                </span>
              </div>

              <span className="al-sep" />

              <Link to="/Admin/Profile" className="al-ditem" onClick={() => setOpen(false)}>
                <i className="bi bi-person-circle" /> Profile
              </Link>
              <Link to="/Admin/Profile" state={{ scroll: 'password' }} className="al-ditem" onClick={() => setOpen(false)}>
                <i className="bi bi-key-fill" /> Change Password
              </Link>

              <span className="al-sep" />

              <button className="al-ditem al-ditem--out" onClick={logout}>
                <i className="bi bi-box-arrow-left" /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ══ BODY ══ */}
      <div className="al-body">

        {/* SIDEBAR */}
        <aside className="al-sidebar">
          <nav className="al-sb-nav">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                className={`al-sb-link ${at(l.to) ? 'al-sb-link--on' : ''}`}
              >
                <i className={`bi ${l.icon}`} />
                <span>{l.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* MAIN */}
        <main className="al-main">{children}</main>
      </div>

    </div>
  )
}
