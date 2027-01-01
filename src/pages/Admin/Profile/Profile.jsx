import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './Profile.css'

export default function Profile() {
  const navigate          = useNavigate()
  const location          = useLocation()
  const [admin, setAdmin] = useState(null)
  const [tab, setTab]     = useState(location.state?.tab === 'password' ? 'password' : 'details')

  // change password state
  const [current, setCurrent] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showC,   setShowC]   = useState(false)
  const [showN,   setShowN]   = useState(false)
  const [busy,    setBusy]    = useState(false)

  const token = localStorage.getItem('adminToken')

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

  const changePassword = async (e) => {
    e.preventDefault()
    if (newPass !== confirm) { toast.error('Passwords do not match'); return }
    if (newPass.length < 6)  { toast.error('Min 6 characters required'); return }
    setBusy(true)
    try {
      const res  = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ currentPassword: current, newPassword: newPass }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      toast.success('Password changed successfully!')
      setCurrent(''); setNewPass(''); setConfirm('')
    } catch (err) {
      toast.error(err.message)
    } finally { setBusy(false) }
  }

  return (
    <AdminLayout admin={admin}>
      <div className="pr-page">

        <div className="pr-head">
          <h2 className="pr-title">Profile</h2>
          <p className="pr-sub">Manage your account details</p>
        </div>

        {/* profile card */}
        <div className="pr-top-card">
          <div className="pr-avatar-lg">
            <i className="bi bi-person-fill" />
          </div>
          <div className="pr-top-info">
            <h3 className="pr-top-name">{admin?.username}</h3>
            <span className="pr-top-role">
              <i className="bi bi-shield-fill-check" /> Owner
            </span>
            <p className="pr-top-joined">
              Member since {admin?.createdAt ? new Date(admin.createdAt).toLocaleDateString('en-PK', { year:'numeric', month:'long', day:'numeric' }) : '—'}
            </p>
          </div>
        </div>

        {/* tabs */}
        <div className="pr-tabs">
          <button
            className={`pr-tab ${tab === 'details' ? 'pr-tab-active' : ''}`}
            onClick={() => setTab('details')}
          >
            <i className="bi bi-person-lines-fill" /> Login Details
          </button>
          <button
            className={`pr-tab ${tab === 'password' ? 'pr-tab-active' : ''}`}
            onClick={() => setTab('password')}
          >
            <i className="bi bi-key-fill" /> Change Password
          </button>
        </div>

        {/* details tab */}
        {tab === 'details' && (
          <div className="pr-card pr-details">
            <h3 className="pr-card-title"><i className="bi bi-info-circle-fill" /> Login Details</h3>
            <div className="pr-detail-grid">
              <div className="pr-detail-item">
                <span className="pr-detail-label">Username</span>
                <span className="pr-detail-val">{admin?.username}</span>
              </div>
              <div className="pr-detail-item">
                <span className="pr-detail-label">Role</span>
                <span className="pr-detail-val pr-detail-gold">Owner</span>
              </div>
              <div className="pr-detail-item">
                <span className="pr-detail-label">Last Login</span>
                <span className="pr-detail-val">
                  {admin?.lastLogin ? new Date(admin.lastLogin).toLocaleString('en-PK') : '—'}
                </span>
              </div>
              <div className="pr-detail-item">
                <span className="pr-detail-label">Account Created</span>
                <span className="pr-detail-val">
                  {admin?.createdAt ? new Date(admin.createdAt).toLocaleString('en-PK') : '—'}
                </span>
              </div>
              <div className="pr-detail-item">
                <span className="pr-detail-label">Password</span>
                <span className="pr-detail-val pr-detail-pass">••••••••</span>
              </div>
            </div>
          </div>
        )}

        {/* change password tab */}
        {tab === 'password' && (
          <div className="pr-card">
            <h3 className="pr-card-title"><i className="bi bi-key-fill" /> Change Password</h3>
            <form onSubmit={changePassword} autoComplete="off" className="pr-form">

              <div className="pr-group">
                <label>Current Password</label>
                <div className="pr-field">
                  <i className="bi bi-lock-fill" />
                  <input
                    type={showC ? 'text' : 'password'}
                    placeholder="Enter current password"
                    value={current}
                    onChange={e => setCurrent(e.target.value)}
                    required
                  />
                  <button type="button" onClick={() => setShowC(p => !p)} tabIndex={-1}>
                    <i className={`bi ${showC ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                  </button>
                </div>
              </div>

              <div className="pr-group">
                <label>New Password</label>
                <div className="pr-field">
                  <i className="bi bi-lock-fill" />
                  <input
                    type={showN ? 'text' : 'password'}
                    placeholder="Enter new password (min 6)"
                    value={newPass}
                    onChange={e => setNewPass(e.target.value)}
                    required
                  />
                  <button type="button" onClick={() => setShowN(p => !p)} tabIndex={-1}>
                    <i className={`bi ${showN ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                  </button>
                </div>
              </div>

              <div className="pr-group">
                <label>Confirm New Password</label>
                <div className={`pr-field ${confirm && confirm !== newPass ? 'pr-field-err' : ''}`}>
                  <i className="bi bi-lock-check-fill" />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                  />
                  {confirm && confirm === newPass &&
                    <i className="bi bi-check-circle-fill pr-ok" />
                  }
                </div>
                {confirm && confirm !== newPass &&
                  <p className="pr-mismatch">Passwords do not match</p>
                }
              </div>

              <button type="submit" className="pr-save-btn" disabled={busy}>
                {busy
                  ? <><span className="pr-spin" />Saving…</>
                  : <><i className="bi bi-check-lg" /> Save Password</>
                }
              </button>

            </form>
          </div>
        )}

      </div>
    </AdminLayout>
  )
}
