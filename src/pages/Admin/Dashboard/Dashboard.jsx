import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../layout/AdminLayout'
import './Dashboard.css'

export default function Dashboard() {
  const navigate          = useNavigate()
  const [admin, setAdmin] = useState(null)
  const [stats, setStats] = useState(null)
  const token             = localStorage.getItem('adminToken')

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
    fetchStats()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setAdmin(data.admin)
    } catch { navigate('/User/Login') }
  }

  const fetchStats = async () => {
    try {
      const res  = await fetch('/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (res.ok) setStats(data.stats)
    } catch {}
  }

  return (
    <AdminLayout admin={admin}>
      <div className="db-page">

        {/* page title */}
        <div className="db-page-head">
          <div>
            <h2 className="db-title">Dashboard</h2>
            <p className="db-sub">Welcome back, <span className="db-uname">{admin?.username ? admin.username.charAt(0).toUpperCase() + admin.username.slice(1) : ''}</span></p>
          </div>
        </div>
        <div className="db-stats">
          {[
            { label:'Total Users',   val: stats?.totalUsers  ?? '0', icon:'bi-people-fill',        cls:'s-purple' },
            { label:'Active Users',  val: stats?.activeUsers ?? '0', icon:'bi-person-check-fill',  cls:'s-green'  },
            { label:'Total Bets',    val: stats?.totalBets   ?? '0', icon:'bi-bar-chart-fill',     cls:'s-gold'   },
            { label:'Revenue',       val: `₨ ${stats?.revenue ?? '0'}`, icon:'bi-cash-stack',     cls:'s-mag'    },
          ].map((s,i) => (
            <div className="db-stat-card" key={i}>
              <div className={`db-stat-icon ${s.cls}`}><i className={`bi ${s.icon}`} /></div>
              <div>
                <p className="db-stat-label">{s.label}</p>
                <p className="db-stat-val">{s.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* info row */}
        <div className="db-info-row">
          <div className="db-card">
            <h3 className="db-card-title"><i className="bi bi-person-badge-fill" /> Account Info</h3>
            <div className="db-info-list">
              {[
                { label:'Username',  val: admin?.username },
                { label:'Role',      val: 'Owner', gold: true },
                { label:'Last Login',val: admin?.lastLogin ? new Date(admin.lastLogin).toLocaleString() : '—' },
                { label:'Created',   val: admin?.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '—' },
              ].map((row,i) => (
                <div className="db-info-item" key={i}>
                  <span>{row.label}</span>
                  <strong className={row.gold ? 'db-gold' : ''}>{row.val}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="db-card db-card-soon">
            <h3 className="db-card-title"><i className="bi bi-clock-history" /> Coming Soon</h3>
            <ul className="db-soon-list">
              {['User Management','Bet History','Live Odds Control','Withdrawal Requests','Reports & Analytics'].map((item,i) => (
                <li key={i}><i className="bi bi-check2-circle" />{item}</li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </AdminLayout>
  )
}
