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

  const [dropOpen,       setDropOpen]       = useState(false)
  const [sideOpen,       setSideOpen]       = useState(false)
  const [announcements,  setAnnouncements]  = useState([])
  const [tickerIdx,      setTickerIdx]      = useState(0)
  const dropRef = useRef(null)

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

  /* fetch active announcements */
  useEffect(() => {
    if (!token) return
    fetch('/api/announcements', {
      headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
    })
      .then(r => r.json())
      .then(d => {
        if (d.success) setAnnouncements((d.announcements || []).filter(a => a.isActive))
      })
      .catch(() => {})
  }, [token])

  /* ticker rotation */
  useEffect(() => {
    if (announcements.length <= 1) return
    const id = setInterval(() => {
      setTickerIdx(i => (i + 1) % announcements.length)
    }, 5000)
    return () => clearInterval(id)
  }, [announcements])

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      })
    } catch {}
    localStorage.removeItem('adminToken')
    toast.success('Logged out')
    navigate('/User/Login')
  }

  const at = (path) => location.pathname === path

  const displayName = cap(admin?.username) || 'Admin'
  const displayRole = TYPE_LABELS[admin?.type] || TYPE_LABELS[admin?.role] || 'Owner'
  const balance     = Number(admin?.balance || admin?.cash || 0).toLocaleString()
  const exposure    = Number(admin?.exposure || 0).toLocaleString()
  const currency    = admin?.currency || 'PKR'

  const navLinks = [
    { to: '/Admin/Dashboard',        icon: 'bi-grid-fill',         label: 'Dashboard',    ownerOnly: false },
    { to: '/Admin/Users',            icon: 'bi-people-fill',       label: 'Users',        ownerOnly: false },
    { to: '/Admin/Add/Currency',     icon: 'bi-currency-exchange', label: 'Add Currency', ownerOnly: true  },
    { to: '/Admin/Add/Announcement', icon: 'bi-megaphone-fill',    label: 'Announcement', ownerOnly: true  },
  ].filter(l => !l.ownerOnly || displayRole === 'Owner')

  const currentAnn = announcements[tickerIdx]

  return (
    <div className="al-wrap">

      {/* ══════ HEADER — BPEXCH style ══════ */}
      <header className="al-header">

        {/* LEFT: brand + hamburger */}
        <div className="al-hd-left">
          <Link to="/Admin/Dashboard" className="al-brand">
            <span className="al-brand-txt">
              <span className="al-b1">Rs</span><span className="al-b2">Bet</span><span className="al-b3">Exch</span>
            </span>
          </Link>
          <button
            className="al-hamburger"
            onClick={() => setSideOpen(o => !o)}
            aria-label="Toggle sidebar"
          >
            <i className={`bi ${sideOpen ? 'bi-x-lg' : 'bi-list'}`} />
          </button>
          {/* current page label */}
          <span className="al-page-label">
            {navLinks.find(l => at(l.to))?.label || 'Dashboard'}
          </span>
        </div>

        {/* MIDDLE: announcement ticker */}
        <div className="al-ticker-wrap">
          {currentAnn ? (
            <div className={`al-ticker al-ticker--${currentAnn.type||'info'}`}>
              <i className="bi bi-megaphone-fill al-ticker-icon"/>
              <span className="al-ticker-txt">{currentAnn.message}</span>
            </div>
          ) : (
            <div className="al-ticker al-ticker--info">
              <i className="bi bi-megaphone-fill al-ticker-icon"/>
              <span className="al-ticker-txt">Welcome to RsBetExch!</span>
            </div>
          )}
        </div>

        {/* RIGHT: B / L / username dropdown */}
        <div className="al-hd-right" ref={dropRef}>
          <div className="al-stats">
            <span className="al-stat">
              <span className="al-stat-lbl">B: {currency}</span>
              <span className="al-stat-val">{balance}</span>
            </span>
            <span className="al-stat-sep">|</span>
            <span className="al-stat">
              <span className="al-stat-lbl">L:</span>
              <span className="al-stat-val">{exposure}</span>
            </span>
          </div>

          <button className="al-user-btn" onClick={() => setDropOpen(o => !o)}>
            <span className="al-uname-txt">{displayName}</span>
            <i className={`bi bi-chevron-down al-arrow ${dropOpen ? 'al-arrow--up' : ''}`} />
          </button>

          {dropOpen && (
            <div className="al-drop">
              <div className="al-drop-head">
                <div className="al-drop-av">
                  <img src="/favico.png" alt="" className="al-drop-av-img" />
                </div>
                <div className="al-drop-meta">
                  <span className="al-drop-uname">{displayName}</span>
                  <span className="al-drop-role">
                    <i className="bi bi-shield-fill-check" /> {displayRole}
                  </span>
                </div>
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

        {sideOpen && (
          <div className="al-sb-overlay" onClick={() => setSideOpen(false)} />
        )}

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
