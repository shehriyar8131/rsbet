import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import bgImg from '../../assets/bg.png'
import './Login.css'

/* ── Particles ── */
function Particles() {
  const canvas = useRef(null)
  useEffect(() => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    let raf
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)
    const dots = Array.from({ length: 55 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.4,
      dx: (Math.random() - 0.5) * 0.35,
      dy: (Math.random() - 0.5) * 0.35,
      color: Math.random() > 0.5 ? '#ffd700' : '#9d4eff',
      a: Math.random() * 0.6 + 0.2,
    }))
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      dots.forEach(d => {
        d.x += d.dx; d.y += d.dy
        if (d.x < 0) d.x = c.width
        if (d.x > c.width) d.x = 0
        if (d.y < 0) d.y = c.height
        if (d.y > c.height) d.y = 0
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = d.color
        ctx.globalAlpha = d.a
        ctx.fill()
      })
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvas} className="lp-particles" />
}

/* ── Loader ── */
function Loader() {
  return (
    <div className="ld">
      <Particles />
      <div className="ld-orb ld-orb1" /><div className="ld-orb ld-orb2" />
      <div className="ld-box">
        <div className="ld-rings">
          <div className="ld-r1" /><div className="ld-r2" /><div className="ld-r3" />
          <img src="/favico.png" className="ld-logo" alt="" />
        </div>
        <p className="ld-brand"><span className="lb-rs">Rs</span><span className="lb-bet">Bet</span><span className="lb-exch">Exch</span></p>
        <p className="ld-slogan">Pakistan's No.1 Betting Exchange</p>
        <div className="ld-track"><div className="ld-fill" /></div>
        <p className="ld-txt">Loading<span className="ld-d"><b>.</b><b>.</b><b>.</b></span></p>
      </div>
    </div>
  )
}

/* ── Login Page ── */
export default function Login() {
  const navigate              = useNavigate()
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)   // toggle user/admin
  const [showPass, setShowPass] = useState(false)
  const [user, setUser]       = useState('')
  const [pass, setPass]       = useState('')
  const [busy, setBusy]       = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 3200)
    return () => clearTimeout(t)
  }, [])

  // reset fields on tab switch
  const switchTab = (admin) => {
    setIsAdmin(admin)
    setUser(''); setPass(''); setShowPass(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)

    if (isAdmin) {
      // ── Admin login ──
      try {
        const res  = await fetch('/api/auth/login', {
          method:      'POST',
          headers:     { 'Content-Type': 'application/json' },
          credentials: 'include',
          body:        JSON.stringify({ username: user, password: pass }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Invalid credentials')
        localStorage.setItem('adminToken', data.token)
        toast.success(`Welcome back, ${data.admin.username}!`)
        navigate('/admin/dashboard')
      } catch (err) {
        toast.error(err.message)
      } finally {
        setBusy(false)
      }
    } else {
      // ── User login — Coming Soon ──
      await new Promise(r => setTimeout(r, 1400))
      toast.custom((t) => (
        <div className={`cs-toast ${t.visible ? 'cs-in' : 'cs-out'}`}>
          <div className="cs-icon"><i className="bi bi-clock-history" /></div>
          <div className="cs-body">
            <p className="cs-title">Coming Soon!</p>
            <p className="cs-msg">We're working on something amazing. Stay tuned!</p>
          </div>
        </div>
      ), { duration: 4000 })
      setBusy(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="lp" style={{ backgroundImage: `url(${bgImg})` }}>
      <div className="lp-ov" />
      <Particles />
      <div className="lp-orb lp-orb-a" /><div className="lp-orb lp-orb-b" /><div className="lp-orb lp-orb-c" />

      <div className="card">
        <i className="brk tl" /><i className="brk tr" />
        <i className="brk bl" /><i className="brk br" />
        <div className="card-bar-top" />

        {/* logo */}
        <div className="logo-wrap">
          <div className="logo-halo" />
          <div className="logo-ring1" />
          <div className="logo-ring2" />
          <img src="/favico.png" alt="RsBetExch" className="logo-img" />
        </div>

        {/* brand */}
        <h1 className="brand">
          <span className="br-rs">Rs</span><span className="br-bet">Bet</span><span className="br-exch">Exch</span>
        </h1>
        <p className="brand-sub">✦ Pakistan's No.1 Betting Exchange ✦</p>

        {/* ── Tab toggle ── */}
        <div className="tab-row">
          <button
            type="button"
            className={`tab-btn ${!isAdmin ? 'tab-active' : ''}`}
            onClick={() => switchTab(false)}
          >
            <i className="bi bi-person-fill" /> User Login
          </button>
          <button
            type="button"
            className={`tab-btn ${isAdmin ? 'tab-active' : ''}`}
            onClick={() => switchTab(true)}
          >
            <i className="bi bi-shield-lock-fill" /> Admin
          </button>
        </div>

        <div className="div-line" />

        {/* form */}
        <form onSubmit={submit} autoComplete="off" className="lp-form">
          <div className="field">
            <span className="fi">
              <i className={`bi ${isAdmin ? 'bi-shield-fill' : 'bi-person-fill'}`} />
            </span>
            <input
              className="finput"
              type="text"
              placeholder={isAdmin ? 'Admin Username' : 'Username'}
              value={user}
              onChange={e => setUser(e.target.value)}
              required
            />
            {user && <i className="bi bi-patch-check-fill fcheck" />}
          </div>

          <div className="field">
            <span className="fi"><i className="bi bi-lock-fill" /></span>
            <input
              className="finput"
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              required
            />
            <button type="button" className="feye" onClick={() => setShowPass(p => !p)} tabIndex={-1}>
              <i className={`bi ${showPass ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
            </button>
          </div>

          <button type="submit" className={`lbtn ${isAdmin ? 'lbtn-admin' : ''}`} disabled={busy}>
            <span className="lbtn-glow" />
            <span className="lbtn-shine" />
            <span className="lbtn-label">
              {busy
                ? <><span className="lspinner" />Signing In…</>
                : isAdmin
                  ? <><i className="bi bi-shield-lock-fill" />&nbsp;ADMIN LOGIN</>
                  : <><i className="bi bi-box-arrow-in-right" />&nbsp;LOGIN NOW</>
              }
            </span>
          </button>
        </form>

        <div className="card-bar-bot" />
      </div>
    </div>
  )
}
