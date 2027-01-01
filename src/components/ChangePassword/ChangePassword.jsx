import { useState } from 'react'
import toast from 'react-hot-toast'
import './ChangePassword.css'

export default function ChangePassword({ onClose }) {
  const [current, setCurrent]   = useState('')
  const [newPass, setNewPass]   = useState('')
  const [confirm, setConfirm]   = useState('')
  const [showC,   setShowC]     = useState(false)
  const [showN,   setShowN]     = useState(false)
  const [busy,    setBusy]      = useState(false)

  const token = localStorage.getItem('adminToken')

  const submit = async (e) => {
    e.preventDefault()
    if (newPass !== confirm) { toast.error('Passwords do not match'); return }
    if (newPass.length < 6)  { toast.error('Min 6 characters required'); return }

    setBusy(true)
    try {
      const res  = await fetch('/api/auth/change-password', {
        method:      'PUT',
        headers:     { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        credentials: 'include',
        body:        JSON.stringify({ currentPassword: current, newPassword: newPass }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      toast.success('Password changed successfully!')
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cp-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="cp-modal">
        <div className="cp-topbar" />

        <div className="cp-header">
          <h2><i className="bi bi-key-fill" /> Change Password</h2>
          <button className="cp-close" onClick={onClose}><i className="bi bi-x-lg" /></button>
        </div>

        <form onSubmit={submit} className="cp-form" autoComplete="off">

          {/* Current password */}
          <div className="cp-group">
            <label>Current Password</label>
            <div className="cp-field">
              <i className="bi bi-lock-fill" />
              <input
                type={showC ? 'text' : 'password'}
                placeholder="Current password"
                value={current}
                onChange={e => setCurrent(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowC(p => !p)} tabIndex={-1}>
                <i className={`bi ${showC ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
              </button>
            </div>
          </div>

          {/* New password */}
          <div className="cp-group">
            <label>New Password</label>
            <div className="cp-field">
              <i className="bi bi-lock-fill" />
              <input
                type={showN ? 'text' : 'password'}
                placeholder="New password (min 6 chars)"
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowN(p => !p)} tabIndex={-1}>
                <i className={`bi ${showN ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
              </button>
            </div>
          </div>

          {/* Confirm */}
          <div className="cp-group">
            <label>Confirm New Password</label>
            <div className={`cp-field ${confirm && confirm !== newPass ? 'cp-err' : ''}`}>
              <i className="bi bi-lock-check-fill" />
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
              />
              {confirm && confirm === newPass && <i className="bi bi-check-circle-fill cp-ok" />}
            </div>
            {confirm && confirm !== newPass &&
              <p className="cp-mismatch">Passwords do not match</p>
            }
          </div>

          <div className="cp-actions">
            <button type="button" className="cp-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="cp-save" disabled={busy}>
              {busy ? <><span className="cp-spin" />Saving…</> : <><i className="bi bi-check-lg" /> Save</>}
            </button>
          </div>
        </form>

        <div className="cp-botbar" />
      </div>
    </div>
  )
}
