import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../layout/AdminLayout'
import './Users.css'

export default function Users() {
  const navigate          = useNavigate()
  const [admin, setAdmin] = useState(null)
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
    } catch { navigate('/User/Login') }
  }

  // placeholder users — will be replaced with real API later
  const users = []

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AdminLayout admin={admin}>
      <div className="us-page">

        {/* header */}
        <div className="us-head">
          <div>
            <h2 className="us-title">Users</h2>
            <p className="us-sub">Manage all registered users</p>
          </div>
          <div className="us-stats-row">
            <div className="us-stat">
              <i className="bi bi-people-fill" />
              <span><b>0</b> Total</span>
            </div>
            <div className="us-stat us-stat--green">
              <i className="bi bi-circle-fill" />
              <span><b>0</b> Active</span>
            </div>
          </div>
        </div>

        {/* search + actions */}
        <div className="us-toolbar">
          <div className="us-search">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search by username…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <i className="bi bi-x" />
              </button>
            )}
          </div>
        </div>

        {/* table */}
        <div className="us-table-wrap">
          <table className="us-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="us-empty">
                    <div className="us-empty-inner">
                      <i className="bi bi-people" />
                      <p>No users yet</p>
                      <span>Users will appear here once they register</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((u, i) => (
                  <tr key={u._id}>
                    <td className="us-num">{i + 1}</td>
                    <td className="us-uname">
                      <span className="us-av"><i className="bi bi-person-fill" /></span>
                      {u.username}
                    </td>
                    <td><span className="us-role">{u.role}</span></td>
                    <td>
                      <span className={`us-status ${u.active ? 'us-active' : 'us-inactive'}`}>
                        <i className="bi bi-circle-fill" />
                        {u.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="us-date">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                    <td className="us-date">{u.lastLogin  ? new Date(u.lastLogin).toLocaleString()   : '—'}</td>
                    <td>
                      <div className="us-actions">
                        <button className="us-btn-view" title="View"><i className="bi bi-eye-fill" /></button>
                        <button className="us-btn-block" title="Block"><i className="bi bi-slash-circle-fill" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </AdminLayout>
  )
}
