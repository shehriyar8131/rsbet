const jwt   = require('jsonwebtoken')
const Admin = require('../models/Admin')

/* ── Generate JWT ── */
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE })

/* ── POST /api/auth/login ── */
const login = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' })
    }

    // find admin — explicitly select password
    const admin = await Admin.findOne({ username: username.toLowerCase() }).select('+password')
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    const isMatch = await admin.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    // update last login
    admin.lastLogin = Date.now()
    await admin.save({ validateBeforeSave: false })

    const token = signToken(admin._id)

    // set cookie
    res.cookie('adminToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    res.status(200).json({
      success: true,
      token,
      admin: {
        id:        admin._id,
        username:  admin.username,
        role:      admin.role,
        lastLogin: admin.lastLogin,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

/* ── POST /api/auth/logout ── */
const logout = (req, res) => {
  res.cookie('adminToken', '', { maxAge: 0 })
  res.status(200).json({ success: true, message: 'Logged out' })
}

/* ── GET /api/auth/me ── */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    admin: {
      id:        req.admin._id,
      username:  req.admin.username,
      role:      req.admin.role,
      lastLogin: req.admin.lastLogin,
      createdAt: req.admin.createdAt,
    },
  })
}

/* ── PUT /api/auth/change-password ── */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both fields required' })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' })
    }

    const admin = await Admin.findById(req.admin._id).select('+password')
    const isMatch = await admin.matchPassword(currentPassword)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' })
    }

    admin.password = newPassword
    await admin.save()

    res.status(200).json({ success: true, message: 'Password changed successfully' })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

module.exports = { login, logout, getMe, changePassword }
