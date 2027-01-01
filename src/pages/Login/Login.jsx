import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import bgImg from '../../assets/bg.png'
import './Login.css'

/* ── custom toast helper ── */
const showToast = (type, title, msg, icon) => {
  toast.custom((t) => (
    <div className={`xt ${type} ${t.visible ? 'xt-in' : 'xt-out'}`}>
      <span className="xt-icon"><i className={`bi ${icon}`} /></span>
      <div className="xt-body">
        <p className="xt-title">{title}</p>
        <p className="xt-msg">{msg}</p>
      </div>
      <button className="xt-close" onClick={() => toast.dismiss(t.id)}>
        <i className="bi bi-x" />
      </button>
    </div>
  ), { duration: 4500, position: 'top-right' })
}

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
      a: Math.random() * 0.5 + 0.2,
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

/* ── Login Page ── */
export default function Login() {
  const navigate                = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [user, setUser]         = useState('')
  const [pass, setPass]         = useState('')
  const [busy, setBusy]         = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)

    try {
      /* ── Step 1: try Admin login ── */
      const adminRes  = await fetch('/api/auth/login', {
        method     : 'POST',
        headers    : { 'Content-Type': 'application/json' },
        credentials: 'include',
        body       : JSON.stringify({ username: user, password: pass }),
      })
      const adminData = await adminRes.json()

      if (adminRes.ok && adminData.success) {
        localStorage.setItem('adminToken', adminData.token)
        showToast('xt-success', 'Login Successful!',
          `Welcome back, ${adminData.admin.username}!`, 'bi-check-circle-fill')
        setTimeout(() => navigate('/Admin/Dashboard'), 1000)
        return
      }

      /* ── Step 2: try User (bettor) login ── */
      const userRes  = await fetch('/api/auth/user-login', {
        method     : 'POST',
        headers    : { 'Content-Type': 'application/json' },
        credentials: 'include',
        body       : JSON.stringify({ username: user, password: pass }),
      })
      const userData = await userRes.json()

      if (userRes.ok && userData.success) {
        localStorage.setItem('userToken', userData.token)
        showToast('xt-success', 'Login Successful!',
          `Welcome, ${userData.user.username}!`, 'bi-check-circle-fill')
        setTimeout(() => navigate('/User/Dashboard'), 1000)
        return
      }

      /* ── Both failed ── */
      const msg = userData.message || adminData.message || 'Invalid credentials'

      if (msg.toLowerCase().includes('deactivat')) {
        showToast('xt-error', 'Account Deactivated',
          'Your account has been deactivated. Contact your admin.', 'bi-slash-circle-fill')
      } else {
        showToast('xt-error', 'Invalid Credentials',
          'Username or password is incorrect. Please try again.', 'bi-x-circle-fill')
      }

    } catch {
      showToast('xt-error', 'Connection Error',
        'Could not reach server. Please try again.', 'bi-wifi-off')
    }

    setBusy(false)
  }

  return (
    <div className="lp" style={{ backgroundImage: `url(${bgImg})` }}>
      <div className="lp-ov" />
      <Particles />
      <div className="lp-orb lp-orb-a" />
      <div className="lp-orb lp-orb-b" />
      <div className="lp-orb lp-orb-c" />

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
        <h1 className="brand" style={{textTransform:'none'}}>
          <span className="br-rs">Rs</span><span className="br-bet">Bet</span><span className="br-exch">Exch</span>
        </h1>
        <p className="brand-sub">✦ Pakistan's No.1 Betting Exchange ✦</p>
        <div className="div-line" />

        {/* form */}
        <form onSubmit={submit} autoComplete="off" className="lp-form">

          <div className="field">
            <span className="fi"><i className="bi bi-person-fill" /></span>
            <input
              className="finput"
              type="text"
              placeholder="Username"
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
            <button type="button" className="feye"
              onClick={() => setShowPass(p => !p)} tabIndex={-1}>
              <i className={`bi ${showPass ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
            </button>
          </div>

          <button type="submit" className="lbtn" disabled={busy}>
            <span className="lbtn-glow" />
            <span className="lbtn-shine" />
            <span className="lbtn-label">
              {busy
                ? <><span className="lspinner" />Signing In…</>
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
