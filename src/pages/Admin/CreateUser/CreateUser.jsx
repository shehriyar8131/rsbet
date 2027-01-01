import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './CreateUser.css'

export default function CreateUser() {
  const navigate          = useNavigate()
  const [admin, setAdmin] = useState(null)
  const [busy,  setBusy]  = useState(false)
  const [form,  setForm]  = useState({
    username:   '',
    password:   '',
    type:       'user',
    isActive:   true,
    bettingAllowed: true,
    reference:  '',
    note:       '',
  })
  const [showPass, setShowPass] = useState(false)
  const token = localStorage.getItem('adminToken')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
    }).then(r => r.json()).then(d => {
      if (d.success) setAdmin(d.admin)
      else navigate('/User/Login')
    }).catch(() => navigate('/User/Login'))
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setBusy(true)
    try {
      // placeholder — replace with real API call
      await new Promise(r => setTimeout(r, 1000))
      toast.success(`User "${form.username}" created successfully!`)
      navigate('/Admin/Users')
    } catch (err) {
      toast.error(err.message || 'Failed to create user')
    } finally { setBusy(false) }
  }

  const cancel = () => navigate('/Admin/Users')

  return (
    <AdminLayout admin={admin}>
      <div className="cu-page">

        {/* breadcrumb */}
        <div className="cu-breadcrumb">
          <Link to="/Admin/Users" className="cu-bc-link">
            <i className="bi bi-people-fill" /> Users
          </Link>
          <i className="bi bi-chevron-right cu-bc-sep" />
          <span>Create User</span>
        </div>

        {/* header */}
        <div className="cu-head">
          <h2 className="cu-title">Create New User</h2>
          <p className="cu-sub">Fill in the details to create a new account</p>
        </div>

        {/* form card */}
        <div className="cu-card">
          <form onSubmit={submit} autoComplete="off" className="cu-form">

            {/* row 1 — username + password */}
            <div className="cu-row">
              <div className="cu-grp">
                <label className="cu-label">
                  <i className="bi bi-person-fill" /> Username <span className="cu-req">*</span>
                </label>
                <div className="cu-field">
                  <i className="bi bi-person-fill" />
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={form.username}
                    onChange={e => set('username', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="cu-grp">
                <label className="cu-label">
                  <i className="bi bi-lock-fill" /> Password <span className="cu-req">*</span>
                </label>
                <div className="cu-field">
                  <i className="bi bi-lock-fill" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={e => set('password', e.target.value)}
                    required
                  />
                  <button type="button" onClick={() => setShowPass(p => !p)} tabIndex={-1}>
                    <i className={`bi ${showPass ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* row 2 — type + reference */}
            <div className="cu-row">
              <div className="cu-grp">
                <label className="cu-label">
                  <i className="bi bi-shield-fill" /> Account Type <span className="cu-req">*</span>
                </label>
                <div className="cu-field cu-select-wrap">
                  <i className="bi bi-shield-fill" />
                  <select value={form.type} onChange={e => set('type', e.target.value)}>
                    <option value="user">User</option>
                    <option value="agent">Agent</option>
                    <option value="subadmin">Sub Admin</option>
                  </select>
                  <i className="bi bi-chevron-down cu-sel-arr" />
                </div>
              </div>

              <div className="cu-grp">
                <label className="cu-label">
                  <i className="bi bi-link-45deg" /> Reference
                </label>
                <div className="cu-field">
                  <i className="bi bi-link-45deg" />
                  <input
                    type="text"
                    placeholder="Reference (optional)"
                    value={form.reference}
                    onChange={e => set('reference', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* row 3 — toggles */}
            <div className="cu-row cu-row-toggles">
              <div className="cu-toggle-grp">
                <div className="cu-toggle-info">
                  <span className="cu-toggle-lbl">
                    <i className="bi bi-toggle-on" /> Is Active
                  </span>
                  <span className="cu-toggle-desc">Allow this user to login</span>
                </div>
                <button
                  type="button"
                  className={`cu-toggle ${form.isActive ? 'cu-toggle--on' : ''}`}
                  onClick={() => set('isActive', !form.isActive)}
                >
                  <span className="cu-toggle-thumb" />
                </button>
              </div>

              <div className="cu-toggle-grp">
                <div className="cu-toggle-info">
                  <span className="cu-toggle-lbl">
                    <i className="bi bi-controller" /> Betting Allowed
                  </span>
                  <span className="cu-toggle-desc">Allow placing bets</span>
                </div>
                <button
                  type="button"
                  className={`cu-toggle ${form.bettingAllowed ? 'cu-toggle--on' : ''}`}
                  onClick={() => set('bettingAllowed', !form.bettingAllowed)}
                >
                  <span className="cu-toggle-thumb" />
                </button>
              </div>
            </div>

            {/* note */}
            <div className="cu-grp cu-grp-full">
              <label className="cu-label">
                <i className="bi bi-sticky-fill" /> Note
              </label>
              <div className="cu-textarea-wrap">
                <textarea
                  placeholder="Add any notes about this user (optional)..."
                  value={form.note}
                  onChange={e => set('note', e.target.value)}
                  rows={3}
                  className="cu-textarea"
                />
              </div>
            </div>

            {/* actions */}
            <div className="cu-actions">
              <button type="button" className="cu-cancel" onClick={cancel}>
                <i className="bi bi-x-lg" /> Cancel
              </button>
              <button type="submit" className="cu-submit" disabled={busy}>
                <span className="cu-submit-shine" />
                {busy
                  ? <><span className="cu-spin" /> Creating…</>
                  : <><i className="bi bi-person-plus-fill" /> Create User</>
                }
              </button>
            </div>

          </form>
        </div>

      </div>
    </AdminLayout>
  )
}
