import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './AdminLogin.css'

export default function AdminLogin() {
  const navigate          = useNavigate()
  const [user, setUser]   = useState('')
  const [pass, setPass]   = useState('')
  const [show, setShow]   = useState(false)
  const [busy, setBusy]   = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res  = await fetch('/api/auth/login', {
        method:      'POST',
        headers:     { 'Content-Type': 'application/json' },
        credentials: 'include',
        body:        JSON.stringify({ username: user, password: pass }),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.message || 'Login failed')

      localStorage.setItem('adminToken', data.token)
      toast.success('Welcome back, Admin!')
      navigate('/admin/dashboard')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="al-wrap">
      <div className="al-orb al-orb1" />
      <div className="al-orb al-orb2" />

      <div className="al-card">
        <div className="al-topbar" />
        <i className="bi bi-shield-lock-fill al-icon" />
        <h1 className="al-title">Admin Panel</h1>
        <p className="al-sub">RsBetExch Dashboard</p>

        <form onSubmit={submit} className="al-form" autoComplete="off">
          <div className="al-field">
            <i className="bi bi-person-fill" />
            <input
              type="text" placeholder="Admin Username"
              value={user} onChange={e => setUser(e.target.value)}
              required
            />
          </div>
          <div className="al-field">
            <i className="bi bi-lock-fill" />
            <input
              type={show ? 'text' : 'password'} placeholder="Password"
              value={pass} onChange={e => setPass(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShow(p => !p)} tabIndex={-1}>
              <i className={`bi ${show ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
            </button>
          </div>

          <button type="submit" className="al-btn" disabled={busy}>
            {busy ? <><span className="al-spin" />Signing In…</> : <><i className="bi bi-box-arrow-in-right" /> LOGIN</>}
          </button>
        </form>
        <div className="al-botbar" />
      </div>
    </div>
  )
}
