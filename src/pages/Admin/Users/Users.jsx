import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../layout/AdminLayout'
import './Users.css'

/* ── Users Page ── */
export default function Users() {
  const navigate          = useNavigate()
  const [admin, setAdmin] = useState(null)
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const token             = localStorage.getItem('adminToken')

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setAdmin(data.admin)
      fetchUsers()
    } catch { navigate('/User/Login') }
  }

  const fetchUsers = async () => {
    try {
      const res  = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (res.ok) setUsers(data.users || [])
    } catch {}
  }

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase())
  )

  const totalCash   = users.reduce((s,u) => s + Number(u.cash   || 0), 0)
  const totalCredit = users.reduce((s,u) => s + Number(u.credit || 0), 0)
  const totalActive = users.filter(u => u.status === 'active').length
  const totalDown   = users.reduce((s,u) => s + Number(u.downline || 0), 0)

  return (
    <AdminLayout admin={admin}>
      <div className="us-page">

        {/* ── page header ── */}
        <div className="us-phd">
          <div>
            <h2 className="us-title">Users</h2>
            <p className="us-sub">Manage all registered users &amp; downline</p>
          </div>
        </div>

        {/* ── stat cards ── */}
        <div className="us-stats">
          <div className="us-sc us-sc--gold">
            <div className="us-sc-icon"><i className="bi bi-cash-stack" /></div>
            <div>
              <p className="us-sc-lbl">Total Cash</p>
              <p className="us-sc-val">₨ {totalCash.toLocaleString()}</p>
            </div>
          </div>
          <div className="us-sc us-sc--purple">
            <div className="us-sc-icon"><i className="bi bi-credit-card-fill" /></div>
            <div>
              <p className="us-sc-lbl">Total Credit</p>
              <p className="us-sc-val">₨ {totalCredit.toLocaleString()}</p>
            </div>
          </div>
          <div className="us-sc us-sc--green">
            <div className="us-sc-icon"><i className="bi bi-people-fill" /></div>
            <div>
              <p className="us-sc-lbl">Total Users</p>
              <p className="us-sc-val">{users.length}</p>
            </div>
          </div>
          <div className="us-sc us-sc--green2">
            <div className="us-sc-icon"><i className="bi bi-person-check-fill" /></div>
            <div>
              <p className="us-sc-lbl">Active Users</p>
              <p className="us-sc-val">{totalActive}</p>
            </div>
          </div>
          <div className="us-sc us-sc--mag">
            <div className="us-sc-icon"><i className="bi bi-diagram-3-fill" /></div>
            <div>
              <p className="us-sc-lbl">Direct Downline</p>
              <p className="us-sc-val">{users.length}</p>
            </div>
          </div>
          <div className="us-sc us-sc--blue">
            <div className="us-sc-icon"><i className="bi bi-diagram-2-fill" /></div>
            <div>
              <p className="us-sc-lbl">Entire Downline</p>
              <p className="us-sc-val">{totalDown + users.length}</p>
            </div>
          </div>
          <div className="us-sc us-sc--orange">
            <div className="us-sc-icon"><i className="bi bi-arrow-up-circle-fill" /></div>
            <div>
              <p className="us-sc-lbl">Upline</p>
              <p className="us-sc-val">{admin?.username || '—'}</p>
            </div>
          </div>
        </div>

        {/* ── toolbar ── */}
        <div className="us-toolbar">
          <button className="us-add-btn" onClick={() => navigate('/Create/User')}>
            <i className="bi bi-person-plus-fill" /> New User
          </button>
          <div className="us-toolbar-right">
            <div className="us-search">
              <i className="bi bi-search" />
              <input
                type="text"
                placeholder="Search username…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')}><i className="bi bi-x" /></button>
              )}
            </div>
            <span className="us-count">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* ── table ── */}
        <div className="us-twrap">
          <table className="us-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Username</th>
                <th>Role</th>
                <th>Cash (₨)</th>
                <th>Credit (₨)</th>
                <th>Exposure</th>
                <th>Downline</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="us-empty">
                      <i className="bi bi-people" />
                      <p>No users yet</p>
                      <span>Click <b>New User</b> to add the first one</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.map((u, i) => (
                <tr key={u._id}>
                  <td className="us-num">{i + 1}</td>
                  <td className="us-uname-cell">
                    <span className="us-av"><i className="bi bi-person-fill" /></span>
                    {u.username}
                  </td>
                  <td><span className={`us-role us-role--${u.role}`}>{u.role}</span></td>
                  <td className="us-money">₨ {Number(u.cash||0).toLocaleString()}</td>
                  <td className="us-money">₨ {Number(u.credit||0).toLocaleString()}</td>
                  <td className="us-exposure">{Number(u.exposure||0).toLocaleString()}</td>
                  <td className="us-num">{u.downline || 0}</td>
                  <td>
                    <span className={`us-badge ${u.status === 'active' ? 'us-badge--on' : 'us-badge--off'}`}>
                      <i className="bi bi-circle-fill" />
                      {u.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="us-date">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                  <td>
                    <div className="us-acts">
                      <button className="us-act us-act--view"  title="View"><i className="bi bi-eye-fill" /></button>
                      <button className="us-act us-act--edit"  title="Edit"><i className="bi bi-pencil-fill" /></button>
                      <button className="us-act us-act--block" title="Block"><i className="bi bi-slash-circle-fill" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </AdminLayout>
  )
}
