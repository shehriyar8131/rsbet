import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import toast                   from 'react-hot-toast'
import ChangePassword          from '../../components/ChangePassword/ChangePassword'
import './Dashboard.css'

export default function Dashboard() {
  const navigate              = useNavigate()
  const [admin, setAdmin]     = useState(null)
  const [stats, setStats]     = useState(null)
  const [showCP, setShowCP]   = useState(false)

  const token = localStorage.getItem('adminToken')

  useEffect(() => {
    if (!token) { navigate('/admin/login'); return }
    fetchMe()
    fetchStats()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/me', {
        headers:     { Authorization: `Bearer ${token}` },
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setAdmin(data.admin)
    } catch {
      navigate('/admin/login')
    }
  }

  const fetchStats = async () => {
    try {
      const res  = await fetch('/api/dashboard/stats', {
        headers:     { Authorization: `Bearer ${token}` },
        credentials: 'include',
      })
      const data = await res.json()
      if (res.ok) setStats(data.stats)
    } catch {}
  }

  const logout = async () => {
    await fetch('/api/auth/logout', {
      method:      'POST',
      headers:     { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
    localStorage.removeItem('adminToken')
    toast.success('Logged out')
    navigate('/admin/login')
  }

  return (
    <div className="db-wrap">
      <div className="db-orb db-orb1" />
      <div className="db-orb db-orb2" />

      {/* ── Sidebar ── */}
      <aside className="db-sidebar">
        <div className="db-logo-wrap">
          <img src="/favico.png" alt="logo" className="db-logo" />
        </div>
        <p className="db-brand">RsBetExch</p>
        <p className="db-role">Admin Panel</p>

        <nav className="db-nav">
          <a href="#" className="db-nav-item active">
            <i className="bi bi-grid-fill" /> Dashboard
          </a>
          <a href="#" className="db-nav-item">
            <i className="bi bi-people-fill" /> Users
          </a>
          <a href="#" className="db-nav-item">
            <i className="bi bi-bar-chart-fill" /> Bets
          </a>
          <a href="#" className="db-nav-item">
            <i className="bi bi-cash-stack" /> Transactions
          </a>
          <a href="#" className="db-nav-item">
            <i className="bi bi-gear-fill" /> Settings
          </a>
        </nav>

        <div className="db-sidebar-bottom">
          <button className="db-nav-item db-cp-btn" onClick={() => setShowCP(true)}>
            <i className="bi bi-key-fill" /> Change Password
          </button>
          <button className="db-nav-item db-logout" onClick={logout}>
            <i className="bi bi-box-arrow-left" /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="db-main">

        {/* Header */}
        <header className="db-header">
          <div>
            <h2 className="db-header-title">Dashboard</h2>
            <p className="db-header-sub">Welcome back, <span>{admin?.username}</span></p>
          </div>
          <div className="db-header-right">
            <span className="db-badge"><i className="bi bi-circle-fill" /> Live</span>
          </div>
        </header>

        {/* Stats cards */}
        <div className="db-stats">
          <div className="db-stat-card">
            <div className="db-stat-icon db-si-users"><i className="bi bi-people-fill" /></div>
            <div>
              <p className="db-stat-label">Total Users</p>
              <p className="db-stat-val">{stats?.totalUsers ?? '—'}</p>
            </div>
          </div>
          <div className="db-stat-card">
            <div className="db-stat-icon db-si-active"><i className="bi bi-person-check-fill" /></div>
            <div>
              <p className="db-stat-label">Active Users</p>
              <p className="db-stat-val">{stats?.activeUsers ?? '—'}</p>
            </div>
          </div>
          <div className="db-stat-card">
            <div className="db-stat-icon db-si-bets"><i className="bi bi-bar-chart-fill" /></div>
            <div>
              <p className="db-stat-label">Total Bets</p>
              <p className="db-stat-val">{stats?.totalBets ?? '—'}</p>
            </div>
          </div>
          <div className="db-stat-card">
            <div className="db-stat-icon db-si-rev"><i className="bi bi-cash-stack" /></div>
            <div>
              <p className="db-stat-label">Revenue</p>
              <p className="db-stat-val">₨ {stats?.revenue ?? '0'}</p>
            </div>
          </div>
        </div>

        {/* Info section */}
        <div className="db-info-row">
          <div className="db-info-card">
            <h3 className="db-info-title"><i className="bi bi-person-badge-fill" /> Admin Info</h3>
            <div className="db-info-list">
              <div className="db-info-item">
                <span>Username</span>
                <strong>{admin?.username}</strong>
              </div>
              <div className="db-info-item">
                <span>Role</span>
                <strong className="db-gold">{admin?.role}</strong>
              </div>
              <div className="db-info-item">
                <span>Last Login</span>
                <strong>{admin?.lastLogin ? new Date(admin.lastLogin).toLocaleString() : '—'}</strong>
              </div>
              <div className="db-info-item">
                <span>Account Created</span>
                <strong>{admin?.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '—'}</strong>
              </div>
            </div>
          </div>

          <div className="db-info-card db-coming-card">
            <h3 className="db-info-title"><i className="bi bi-clock-history" /> Coming Soon</h3>
            <ul className="db-coming-list">
              <li><i className="bi bi-check2-circle" /> User Management</li>
              <li><i className="bi bi-check2-circle" /> Bet History</li>
              <li><i className="bi bi-check2-circle" /> Live Odds Control</li>
              <li><i className="bi bi-check2-circle" /> Withdrawal Requests</li>
              <li><i className="bi bi-check2-circle" /> Reports & Analytics</li>
            </ul>
          </div>
        </div>

      </main>

      {/* Change Password Modal */}
      {showCP && <ChangePassword onClose={() => setShowCP(false)} />}
    </div>
  )
}
