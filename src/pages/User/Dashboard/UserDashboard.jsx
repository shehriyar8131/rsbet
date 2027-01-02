import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './UserDashboard.css'

export default function UserDashboard() {
  const navigate   = useNavigate()
  const token      = localStorage.getItem('userToken')
  const dropRef    = useRef(null)

  const [user,          setUser]          = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [tickerIdx,     setTickerIdx]     = useState(0)
  const [dropOpen,      setDropOpen]      = useState(false)

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
    fetchAnnouncements()
  }, [])

  /* close dropdown on outside click */
  useEffect(() => {
    const fn = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  /* ticker rotation */
  useEffect(() => {
    if (announcements.length <= 1) return
    const id = setInterval(() => {
      setTickerIdx(i => (i + 1) % announcements.length)
    }, 5000)
    return () => clearInterval(id)
  }, [announcements])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/user-me', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setUser(data.user)
    } catch {
      localStorage.removeItem('userToken')
      navigate('/User/Login')
    }
  }

  const fetchAnnouncements = async () => {
    try {
      /* use userToken for announcements fetch */
      const res  = await fetch('/api/announcements', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (data.success) setAnnouncements((data.announcements || []).filter(a => a.isActive))
    } catch {}
  }

  const logout = () => {
    localStorage.removeItem('userToken')
    toast.success('Logged out')
    navigate('/User/Login')
  }

  const cap     = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
  const balance  = Number(user?.cash  || 0).toLocaleString()
  const exposure = Number(user?.exposure || 0).toLocaleString()
  const currency = user?.currency || 'PKR'
  const currentAnn = announcements[tickerIdx]

  return (
    <div className="ud-wrap">
      <div className="ud-orb ud-orb1"/><div className="ud-orb ud-orb2"/>

      {/* ══ HEADER — BPEXCH style ══ */}
      <header className="ud-header">

        {/* LEFT: brand */}
        <div className="ud-hd-left">
          <span className="ud-brand-txt">
            <span className="ud-n1">Rs</span><span className="ud-n2">Bet</span><span className="ud-n3">Exch</span>
          </span>
          <span className="ud-page-lbl">Dashboard</span>
        </div>

        {/* MIDDLE: announcement ticker */}
        <div className="ud-ticker-wrap">
          {currentAnn ? (
            <div className={`ud-ticker ud-ticker--${currentAnn.type||'info'}`}>
              <i className="bi bi-megaphone-fill ud-ticker-icon"/>
              <span className="ud-ticker-txt">{currentAnn.message}</span>
            </div>
          ) : (
            <div className="ud-ticker ud-ticker--info">
              <i className="bi bi-megaphone-fill ud-ticker-icon"/>
              <span className="ud-ticker-txt">Welcome to RsBetExch — Pakistan's No.1 Betting Exchange!</span>
            </div>
          )}
        </div>

        {/* RIGHT: B / L / username dropdown */}
        <div className="ud-hd-right" ref={dropRef}>
          <div className="ud-hd-stats">
            <span className="ud-hd-stat">
              <span className="ud-stat-lbl">B: {currency}</span>
              <span className="ud-stat-val">{balance}</span>
            </span>
            <span className="ud-stat-sep">|</span>
            <span className="ud-hd-stat">
              <span className="ud-stat-lbl">L:</span>
              <span className="ud-stat-val">{exposure}</span>
            </span>
          </div>
          <button className="ud-user-btn" onClick={() => setDropOpen(o => !o)}>
            <span className="ud-uname-txt">{cap(user?.username)}</span>
            <i className={`bi bi-chevron-down ud-arrow ${dropOpen?'ud-arrow--up':''}`}/>
          </button>

          {dropOpen && (
            <div className="ud-drop">
              <div className="ud-drop-hd">
                <i className="bi bi-person-circle ud-drop-icon"/>
                <div>
                  <p className="ud-drop-name">{cap(user?.username)}</p>
                  <p className="ud-drop-type">{user?.type || 'Bettor'}</p>
                </div>
              </div>
              <span className="ud-drop-sep"/>
              <button className="ud-drop-item ud-drop-out" onClick={logout}>
                <i className="bi bi-box-arrow-left"/> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ══ MAIN ══ */}
      <main className="ud-main">

        {/* welcome */}
        <div className="ud-welcome">
          <h2 className="ud-wtitle">
            Welcome, <span>{cap(user?.username)}</span>!
          </h2>
          <p className="ud-wsub">Pakistan's No.1 Betting Exchange</p>
        </div>

        {/* balance cards */}
        <div className="ud-cards">
          <div className="ud-card ud-card--gold">
            <div className="ud-card-icon"><i className="bi bi-cash-stack"/></div>
            <div>
              <p className="ud-card-lbl">Balance</p>
              <p className="ud-card-val">{currency} {Number(user?.cash||0).toLocaleString()}</p>
            </div>
          </div>
          <div className="ud-card ud-card--purple">
            <div className="ud-card-icon"><i className="bi bi-credit-card-fill"/></div>
            <div>
              <p className="ud-card-lbl">Credit</p>
              <p className="ud-card-val">{currency} {Number(user?.credit||0).toLocaleString()}</p>
            </div>
          </div>
          <div className="ud-card ud-card--green">
            <div className="ud-card-icon"><i className="bi bi-shield-fill-check"/></div>
            <div>
              <p className="ud-card-lbl">Status</p>
              <p className={`ud-card-val ${user?.isActive?'ud-status--active':'ud-status--off'}`}>
                {user?.isActive ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
          <div className="ud-card ud-card--mag">
            <div className="ud-card-icon"><i className="bi bi-controller"/></div>
            <div>
              <p className="ud-card-lbl">Betting</p>
              <p className="ud-card-val">{user?.bettingAllowed ? 'Allowed' : 'Disabled'}</p>
            </div>
          </div>
        </div>

        {/* coming soon */}
        <div className="ud-coming">
          <div className="ud-coming-icon"><i className="bi bi-clock-history"/></div>
          <h3>Features Coming Soon</h3>
          <p>Cricket, Football, Casino and more betting options are on the way!</p>
          <ul className="ud-coming-list">
            {['Live Cricket Betting','Casino Games','Football Betting','Horse Racing','Live Score Updates'].map((item,i)=>(
              <li key={i}><i className="bi bi-check2-circle"/> {item}</li>
            ))}
          </ul>
        </div>

      </main>
    </div>
  )
}
