import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import './AdminLayout.css'

const TYPE_LABELS = {
  'owner'         : 'Owner',
  'sub-owner'     : 'Sub-Owner',
  'super-company' : 'Super Company',
  'company'       : 'Company',
  'super-admin'   : 'Super Admin',
  'admin'         : 'Admin',
  'super-partner' : 'Super Partner',
  'partner'       : 'Partner',
  'sub-partner'   : 'Sub-Partner',
  'super-master'  : 'Super Master',
  'master'        : 'Master',
  'agent'         : 'Agent',
  'bettor'        : 'Bettor',
}

/* capitalize first letter of each word */
const cap = (str) => str
  ? str.charAt(0).toUpperCase() + str.slice(1)
  : ''

export default function AdminLayout({ children, admin }) {
  const navigate           = useNavigate()
  const location           = useLocation()
  const [dropOpen, setDropOpen] = useState(false)
  const [sideOpen, setSideOpen] = useState(false)
  const dropRef            = useRef(null)

  /* close dropdown on outside click */
  useEffect(() => {
    const fn = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  /* close sidebar on route change */
  useEffect(() => { setSideOpen(false) }, [location.pathname])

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

  const displayName = cap(admin?.username) || 'Admin'
  const displayRole = TYPE_LABELS[admin?.type] || TYPE_LABELS[admin?.role] || 'Owner'

  const navLinks = [
    { to: '/Admin/Dashboard',        icon: 'bi-grid-fill',         label: 'Dashboard',    ownerOnly: false },
    { to: '/Admin/Users',            icon: 'bi-people-fill',       label: 'Users',        ownerOnly: false },
    { to: '/Admin/Add/Currency',     icon: 'bi-currency-exchange', label: 'Add Currency', ownerOnly: true  },
    { to: '/Admin/Add/Announcement', icon: 'bi-megaphone-fill',    label: 'Announcement', ownerOnly: true  },
  ].filter(l => !l.ownerOnly || displayRole === 'Owner')

  return (
    <div className="al-wrap">

      {/* ══════ HEADER ══════ */}
      <header className="al-header">

        {/* hamburger — mobile only */}
        <button
          className="al-hamburger"
          onClick={() => setSideOpen(o => !o)}
          aria-label="Toggle sidebar"
        >
          <i className={`bi ${sideOpen ? 'bi-x-lg' : 'bi-list'}`} />
        </button>

        {/* brand — hidden on mobile */}
        <Link to="/Admin/Dashboard" className="al-brand">
          <img src="/favico.png" alt="" className="al-brand-logo" />
          <span className="al-brand-txt">
            <span className="al-b1">Rs</span><span className="al-b2">Bet</span><span className="al-b3">Exch</span>
          </span>
        </Link>

        {/* mobile username — only visible on mobile */}
        <span className="al-mobile-name">{displayName}</span>

        <div className="al-spacer" />

        {/* right — user dropdown */}
        <div className="al-right" ref={dropRef}>
          <button className="al-user-btn" onClick={() => setDropOpen(o => !o)}>
            <span className="al-avatar">
              <img src="/favico.png" alt="" className="al-avatar-img" />
            </span>
            <span className="al-uinfo">
              <span className="al-uname">{displayName}</span>
              <span className="al-urole">{displayRole}</span>
            </span>
            <i className={`bi bi-chevron-down al-arrow ${dropOpen ? 'al-arrow--up' : ''}`} />
          </button>

          {dropOpen && (
            <div className="al-drop">
              <div className="al-drop-head">
                <span className="al-drop-av">
                  <img src="/favico.png" alt="" className="al-drop-av-img" />
                </span>
                <span className="al-drop-meta">
                  <span className="al-drop-uname">{displayName}</span>
                  <span className="al-drop-role">
                    <i className="bi bi-shield-fill-check" /> {displayRole}
                  </span>
                </span>
              </div>

              <span className="al-sep" />

              <Link to="/Admin/Profile" className="al-ditem" onClick={() => setDropOpen(false)}>
                <i className="bi bi-person-circle" /> Profile
              </Link>
              <span className="al-sep" />

              <button className="al-ditem al-ditem--out" onClick={logout}>
                <i className="bi bi-box-arrow-left" /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ══════ BODY ══════ */}
      <div className="al-body">

        {/* mobile overlay */}
        {sideOpen && (
          <div className="al-sb-overlay" onClick={() => setSideOpen(false)} />
        )}

        {/* SIDEBAR */}
        <aside className={`al-sidebar ${sideOpen ? 'al-sidebar--open' : ''}`}>

          {/* mobile close btn inside sidebar */}
          <button className="al-sb-close" onClick={() => setSideOpen(false)}>
            <i className="bi bi-x-lg" />
          </button>

          {/* logo inside sidebar */}
          <div className="al-sb-brand">
            <img src="/favico.png" alt="" className="al-sb-logo" />
            <span className="al-sb-name">
              <span className="al-b1">Rs</span><span className="al-b2">Bet</span><span className="al-b3">Exch</span>
            </span>
          </div>

          <nav className="al-sb-nav">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                className={`al-sb-link ${at(l.to) ? 'al-sb-link--on' : ''}`}
                onClick={() => setSideOpen(false)}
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
