import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './UserDashboard.css'

export default function UserDashboard() {
  const navigate        = useNavigate()
  const [user, setUser] = useState(null)
  const token           = localStorage.getItem('userToken')

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/user-me', {
        headers    : { Authorization: `Bearer ${token}` },
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setUser(data.user)
    } catch {
      localStorage.removeItem('userToken')
      navigate('/User/Login')
    }
  }

  const logout = async () => {
    localStorage.removeItem('userToken')
    toast.success('Logged out')
    navigate('/User/Login')
  }

  return (
    <div className="ud-wrap">
      <div className="ud-orb ud-orb1" /><div className="ud-orb ud-orb2" />

      {/* header */}
      <header className="ud-header">
        <div className="ud-header-brand">
          <img src="/favico.png" alt="" className="ud-header-logo" />
          <span className="ud-header-name">
            <span className="ud-n1">Rs</span><span className="ud-n2">Bet</span><span className="ud-n3">Exch</span>
          </span>
        </div>
        <div className="ud-header-right">
          <span className="ud-username">
            <i className="bi bi-person-fill" />
            {user?.username}
          </span>
          <button className="ud-logout" onClick={logout}>
            <i className="bi bi-box-arrow-right" /> Logout
          </button>
        </div>
      </header>

      {/* main */}
      <main className="ud-main">

        {/* welcome */}
        <div className="ud-welcome">
          <h2 className="ud-wtitle">
            Welcome, <span>{user?.username}</span>!
          </h2>
          <p className="ud-wsub">Pakistan's No.1 Betting Exchange</p>
        </div>

        {/* balance cards */}
        <div className="ud-cards">
          <div className="ud-card ud-card--gold">
            <div className="ud-card-icon"><i className="bi bi-cash-stack" /></div>
            <div>
              <p className="ud-card-lbl">Balance</p>
              <p className="ud-card-val">₨ {(user?.cash ?? user?.balance ?? 0).toLocaleString()}</p>
            </div>
          </div>
          <div className="ud-card ud-card--purple">
            <div className="ud-card-icon"><i className="bi bi-credit-card-fill" /></div>
            <div>
              <p className="ud-card-lbl">Credit</p>
              <p className="ud-card-val">₨ {user?.credit?.toLocaleString() || '0'}</p>
            </div>
          </div>
          <div className="ud-card ud-card--green">
            <div className="ud-card-icon"><i className="bi bi-shield-fill-check" /></div>
            <div>
              <p className="ud-card-lbl">Status</p>
              <p className="ud-card-val ud-status--active">{user?.isActive ? 'Active' : 'Inactive'}</p>
            </div>
          </div>
          <div className="ud-card ud-card--mag">
            <div className="ud-card-icon"><i className="bi bi-controller" /></div>
            <div>
              <p className="ud-card-lbl">Betting</p>
              <p className="ud-card-val">{user?.bettingAllowed ? 'Allowed' : 'Disabled'}</p>
            </div>
          </div>
        </div>

        {/* coming soon */}
        <div className="ud-coming">
          <div className="ud-coming-icon"><i className="bi bi-clock-history" /></div>
          <h3>Features Coming Soon</h3>
          <p>Cricket, Football, Casino and more betting options are on the way!</p>
          <ul className="ud-coming-list">
            {['Live Cricket Betting','Casino Games','Football Betting','Horse Racing','Live Score Updates'].map((item, i) => (
              <li key={i}><i className="bi bi-check2-circle" /> {item}</li>
            ))}
          </ul>
        </div>

      </main>
    </div>
  )
}
