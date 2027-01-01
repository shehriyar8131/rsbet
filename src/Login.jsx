import { useState, useEffect, useRef } from 'react'
import bgImg from './assets/bg.png'
import './Login.css'

/* ══════════════════════════════════════════
   PARTICLES
══════════════════════════════════════════ */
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
      x: Math.random() * c.width,
      y: Math.random() * c.height,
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
  return <canvas ref={canvas} className="particles" />
}

/* ══════════════════════════════════════════
   LOADER
══════════════════════════════════════════ */
function Loader() {
  return (
    <div className="ld">
      <Particles />
      <div className="ld-glow-orb ld-orb1" />
      <div className="ld-glow-orb ld-orb2" />

      <div className="ld-box">
        {/* rings */}
        <div className="ld-rings">
          <div className="ld-ring ld-ring1" />
          <div className="ld-ring ld-ring2" />
          <div className="ld-ring ld-ring3" />
          <img src="/favico.png" className="ld-logo" alt="" />
        </div>

        {/* brand */}
        <div className="ld-brand">
          <span className="lb-rs">Rs</span><span className="lb-bet">Bet</span><span className="lb-exch">Exch</span>
        </div>
        <p className="ld-slogan">Pakistan's No.1 Betting Exchange</p>

        {/* bar */}
        <div className="ld-track"><div className="ld-fill" /></div>
        <p className="ld-pct">
          Loading<span className="ld-d"><b>.</b><b>.</b><b>.</b></span>
        </p>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   LOGIN
══════════════════════════════════════════ */
export default function Login() {
  const [loading, setLoading]   = useState(true)
  const [showPass, setShowPass] = useState(false)
  const [user, setUser]         = useState('')
  const [pass, setPass]         = useState('')
  const [busy, setBusy]         = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 3200)
    return () => clearTimeout(t)
  }, [])

  const submit = e => {
    e.preventDefault()
    setBusy(true)
    setTimeout(() => setBusy(false), 2200)
  }

  if (loading) return <Loader />

  return (
    <div className="pg" style={{ backgroundImage: `url(${bgImg})` }}>
      <div className="pg-ov" />
      <Particles />

      {/* ambient orbs */}
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />

      <div className="card">
        {/* corner brackets */}
        <i className="brk brk-tl" /><i className="brk brk-tr" />
        <i className="brk brk-bl" /><i className="brk brk-br" />

        {/* top neon bar */}
        <div className="card-neon-top" />

        {/* ── LOGO ── */}
        <div className="logo-wrap">
          <div className="logo-halo" />
          <div className="logo-ring" />
          <div className="logo-ring2" />
          <img src="/favico.png" alt="RsBetExch" className="logo-img" />
        </div>

        {/* ── BRAND ── */}
        <h1 className="brand">
          <span className="br-rs">Rs</span><span className="br-bet">Bet</span><span className="br-exch">Exch</span>
        </h1>
        <p className="brand-sub">✦ &nbsp;Pakistan's No.1 Betting Exchange&nbsp; ✦</p>

        {/* ── DIVIDER ── */}
        <div className="div-line" />

        {/* ── FORM ── */}
        <form onSubmit={submit} autoComplete="off" className="form">

          {/* username */}
          <div className="field">
            <span className="field-icon">
              <i className="bi bi-person-fill" />
            </span>
            <input
              className="field-input"
              type="text"
              placeholder="Username"
              value={user}
              onChange={e => setUser(e.target.value)}
              required
            />
            {user && <i className="bi bi-patch-check-fill field-ok" />}
          </div>

          {/* password */}
          <div className="field">
            <span className="field-icon">
              <i className="bi bi-lock-fill" />
            </span>
            <input
              className="field-input"
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              required
            />
            <button type="button" className="eye-btn" onClick={() => setShowPass(p => !p)} tabIndex={-1}>
              <i className={`bi ${showPass ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
            </button>
          </div>

          {/* submit btn */}
          <button type="submit" className="login-btn" disabled={busy}>
            <span className="btn-glow" />
            <span className="btn-shine" />
            <span className="btn-label">
              {busy
                ? <><span className="spinner" />Signing In…</>
                : <><i className="bi bi-box-arrow-in-right" />&nbsp;LOGIN NOW</>
              }
            </span>
          </button>

        </form>

        {/* bottom neon bar */}
        <div className="card-neon-bot" />
      </div>
    </div>
  )
}
