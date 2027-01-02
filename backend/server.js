require('dotenv').config()
const express      = require('express')
const cors         = require('cors')
const cookieParser = require('cookie-parser')
const connectDB    = require('./config/db')
const seedAdmin    = require('./utils/seedAdmin')

// ── Routes ──
const authRoutes          = require('./routes/auth')
const dashboardRoutes     = require('./routes/dashboard')
const userRoutes          = require('./routes/users')
const currencyRoutes      = require('./routes/currencies')
const announcementRoutes  = require('./routes/announcements')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Connect DB then seed ──
connectDB().then(() => seedAdmin())

// ── Middleware ──
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://rsbet.vercel.app',
    'https://rsbetexch.com',
    'https://www.rsbetexch.com',
  ],
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())

// ── API Routes ──
app.use('/api/auth',          authRoutes)
app.use('/api/dashboard',     dashboardRoutes)
app.use('/api/users',         userRoutes)
app.use('/api/currencies',    currencyRoutes)
app.use('/api/announcements', announcementRoutes)

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'RsBetExch API running 🚀', env: process.env.NODE_ENV })
})

// ── 404 handler ──
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
})

// ── Error handler ──
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ success: false, message: 'Server error' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
