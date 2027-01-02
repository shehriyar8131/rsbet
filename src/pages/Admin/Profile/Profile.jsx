import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './Profile.css'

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

export default function Profile() {
  const navigate          = useNavigate()
  const location          = useLocation()
  const [admin, setAdmin] = useState(null)
  const [current, setCurrent] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showC,   setShowC]   = useState(false)
  const [showN,   setShowN]   = useState(false)
  const [showCf,  setShowCf]  = useState(false)
  const [busy,    setBusy]    = useState(false)
  const pwRef                 = useRef(null)

  const token = localStorage.getItem('adminToken')

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
  }, [])

  // scroll to password section if coming from dropdown
  useEffect(() => {
    if (location.state?.scroll === 'password' && pwRef.current) {
      setTimeout(() => pwRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300)
    }
  }, [location.state, admin])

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

        {/* ─ page header ─ */}
        <div className="pr-head">
          <h2 className="pr-title">Profile</h2>
          <p className="pr-sub">Manage your account settings</p>
        </div>

        {/* ─ avatar card ─ */}
        <div className="pr-hero">
          <div className="pr-hero-av">
            <img src="/favico.png" alt="logo" className="pr-hero-av-img" />
          </div>
          <div>
            <h3 className="pr-hero-name">
              {admin?.username ? admin.username.charAt(0).toUpperCase() + admin.username.slice(1) : ''}
            </h3>
            <span className="pr-hero-badge">
              <i className="bi bi-shield-fill-check" />
              {TYPE_LABELS[admin?.type] || TYPE_LABELS[admin?.role] || 'Owner'}
            </span>
            <p className="pr-hero-since">
              Member since {admin?.createdAt
                ? new Date(admin.createdAt).toLocaleDateString('en-PK', { year:'numeric', month:'long', day:'numeric' })
                : '—'}
            </p>
          </div>
        </div>

        {/* ─ login details ─ */}
        <div className="pr-card">
          <h3 className="pr-card-hd"><i className="bi bi-info-circle-fill" /> Login Details</h3>
          <div className="pr-rows">
            {[
              { label:'Username',       val: admin?.username ? admin.username.charAt(0).toUpperCase() + admin.username.slice(1) : '—' },
              { label:'Role',           val: TYPE_LABELS[admin?.type] || TYPE_LABELS[admin?.role] || 'Owner', gold: true },
              { label:'Last Login',     val: admin?.lastLogin  ? new Date(admin.lastLogin).toLocaleString('en-PK')  : '—' },
              { label:'Account Created',val: admin?.createdAt  ? new Date(admin.createdAt).toLocaleString('en-PK') : '—' },
            ].map((r, i) => (
              <div className="pr-row" key={i}>
                <span className="pr-row-lbl">{r.label}</span>
                <span className={`pr-row-val ${r.gold ? 'pr-gold' : ''} ${r.dim ? 'pr-dim' : ''}`}>{r.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ─ change password ─ */}
        <div className="pr-card" ref={pwRef}>
          <h3 className="pr-card-hd"><i className="bi bi-key-fill" /> Change Password</h3>
          <form onSubmit={changePassword} autoComplete="off" className="pr-form">

            <div className="pr-grp">
              <label>Current Password</label>
              <div className="pr-field">
                <i className="bi bi-lock-fill" />
                <input type={showC ? 'text' : 'password'} placeholder="Current password"
                  value={current} onChange={e => setCurrent(e.target.value)} required />
                <button type="button" onClick={() => setShowC(p => !p)} tabIndex={-1}>
                  <i className={`bi ${showC ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                </button>
              </div>
            </div>

            <div className="pr-grp">
              <label>New Password</label>
              <div className="pr-field">
                <i className="bi bi-lock-fill" />
                <input type={showN ? 'text' : 'password'} placeholder="New password (min 6 chars)"
                  value={newPass} onChange={e => setNewPass(e.target.value)} required />
                <button type="button" onClick={() => setShowN(p => !p)} tabIndex={-1}>
                  <i className={`bi ${showN ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                </button>
              </div>
            </div>

            <div className="pr-grp">
              <label>Confirm New Password</label>
              <div className={`pr-field ${confirm && confirm !== newPass ? 'pr-field--err' : ''}`}>
                <i className="bi bi-lock-check-fill" />
                <input type={showCf ? 'text' : 'password'} placeholder="Confirm new password"
                  value={confirm} onChange={e => setConfirm(e.target.value)} required />
                <button type="button" onClick={() => setShowCf(p => !p)} tabIndex={-1}>
                  <i className={`bi ${showCf ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                </button>
                {confirm && confirm === newPass && <i className="bi bi-check-circle-fill pr-ok" />}
              </div>
              {confirm && confirm !== newPass && <p className="pr-err-txt">Passwords do not match</p>}
            </div>

            <button type="submit" className="pr-btn" disabled={busy}>
              {busy
                ? <><span className="pr-spin" />Saving…</>
                : <><i className="bi bi-check-lg" /> Save Password</>
              }
            </button>

          </form>
        </div>

      </div>
    </AdminLayout>
  )
}
