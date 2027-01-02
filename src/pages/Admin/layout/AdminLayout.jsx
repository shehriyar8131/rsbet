import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import './AdminLayout.css'

const TYPE_LABELS = {
  'owner':'Owner','sub-owner':'Sub-Owner','super-company':'Super Company',
  'company':'Company','super-admin':'Super Admin','admin':'Admin',
  'super-partner':'Super Partner','partner':'Partner','sub-partner':'Sub-Partner',
  'super-master':'Super Master','master':'Master','agent':'Agent','bettor':'Bettor',
}

const cap = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : ''

export default function AdminLayout({ children, admin }) {
  const navigate  = useNavigate()
  const location  = useLocation()
  const token     = localStorage.getItem('adminToken')

  const [dropOpen,      setDropOpen]      = useState(false)
  const [sideOpen,      setSideOpen]      = useState(false)
  const [announcements, setAnnouncements] = useState([])
  const [tickerIdx,     setTickerIdx]     = useState(0)
  const dropRef = useRef(null)

  useEffect(() => {
    const fn = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  useEffect(() => { setSideOpen(false) }, [location.pathname])

  /* fetch active announcements for ticker */
  useEffect(() => {
    if (!token) return
    fetch('/api/announcements', {
      headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
    })
      .then(r => r.json())
      .then(d => { if (d.success) setAnnouncements((d.announcements || []).filter(a => a.isActive)) })
      .catch(() => {})
  }, [token])

  /* ticker rotation every 5s */
  useEffect(() => {
    if (announcements.length <= 1) return
    const id = setInterval(() => setTickerIdx(i => (i + 1) % announcements.length), 5000)
    return () => clearInterval(id)
  }, [announcements])

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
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

  const currentAnn = announcements[tickerIdx]

  return (
    <div className="al-wrap">

      {/* ══════ HEADER ══════ */}
      <header className="al-header">

        {/* LEFT: hamburger (mobile) + brand */}
        <button className="al-hamburger" onClick={() => setSideOpen(o => !o)} aria-label="Toggle sidebar">
          <i className={`bi ${sideOpen ? 'bi-x-lg' : 'bi-list'}`} />
        </button>

        <Link to="/Admin/Dashboard" className="al-brand">
          <img src="/favico.png" alt="" className="al-brand-logo" />
          <span className="al-brand-txt">
            <span className="al-b1">Rs</span><span className="al-b2">Bet</span><span className="al-b3">Exch</span>
          </span>
        </Link>

        {/* mobile username */}
        <span className="al-mobile-name">{displayName}</span>

        {/* MIDDLE: announcement ticker */}
        <div className="al-ticker-wrap">
          <div className={`al-ticker al-ticker--${currentAnn?.type || 'info'}`}>
            <i className="bi bi-megaphone-fill al-ticker-icon" />
            <span className="al-ticker-txt">
              {currentAnn ? currentAnn.message : 'Welcome to RsBetExch!'}
            </span>
          </div>
        </div>

        {/* RIGHT: user dropdown */}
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

        {sideOpen && <div className="al-sb-overlay" onClick={() => setSideOpen(false)} />}

        <aside className={`al-sidebar ${sideOpen ? 'al-sidebar--open' : ''}`}>
          <button className="al-sb-close" onClick={() => setSideOpen(false)}>
            <i className="bi bi-x-lg" />
          </button>
          <div className="al-sb-brand">
            <img src="/favico.png" alt="" className="al-sb-logo" />
            <span className="al-sb-name">
              <span className="al-b1">Rs</span><span className="al-b2">Bet</span><span className="al-b3">Exch</span>
            </span>
          </div>
          <nav className="al-sb-nav">
            {navLinks.map((l) => (
              <Link key={l.label} to={l.to}
                className={`al-sb-link ${at(l.to) ? 'al-sb-link--on' : ''}`}
                onClick={() => setSideOpen(false)}
              >
                <i className={`bi ${l.icon}`} />
                <span>{l.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <main className="al-main">{children}</main>
      </div>

    </div>
  )
}
