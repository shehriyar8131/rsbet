const jwt   = require('jsonwebtoken')
const Admin = require('../models/Admin')
const User  = require('../models/User')

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE })

/* ── POST /api/auth/login  — tries Admin first, then non-bettor User ── */
const login = async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password)
      return res.status(400).json({ success:false, message:'Username and password required' })

    /* 1. try Admin model */
    const admin = await Admin.findOne({ username: username.toLowerCase() }).select('+password')
    if (admin) {
      const isMatch = await admin.matchPassword(password)
      if (!isMatch)
        return res.status(401).json({ success:false, message:'Invalid credentials' })

      admin.lastLogin = Date.now()
      await admin.save({ validateBeforeSave: false })
      const token = signToken(admin._id)

      res.cookie('adminToken', token, {
        httpOnly: true,
        secure  : process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge  : 7 * 24 * 60 * 60 * 1000,
      })

      return res.status(200).json({
        success : true,
        role    : 'admin',
        token,
        admin: {
          id       : admin._id,
          username : admin.username,
          role     : admin.role,
          type     : admin.type || 'owner',
          lastLogin: admin.lastLogin,
        },
      })
    }

    /* 2. try non-bettor User model */
    const user = await User.findOne({ username: username.toLowerCase() }).select('+password')
    if (user && user.type !== 'bettor') {
      if (!user.isActive)
        return res.status(403).json({ success:false, message:'Account deactivated. Contact your admin.' })

      const isMatch = await user.matchPassword(password)
      if (!isMatch)
        return res.status(401).json({ success:false, message:'Invalid credentials' })

      user.lastLogin = Date.now()
      await user.save({ validateBeforeSave: false })
      const token = signToken(user._id)

      res.cookie('adminToken', token, {
        httpOnly: true,
        secure  : process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge  : 7 * 24 * 60 * 60 * 1000,
      })

      return res.status(200).json({
        success : true,
        role    : 'admin',        // treated as admin for dashboard access
        token,
        admin: {
          id       : user._id,
          username : user.username,
          role     : user.type,
          type     : user.type,
          lastLogin: user.lastLogin,
        },
      })
    }

    /* 3. not found or is bettor */
    return res.status(401).json({ success:false, message:'Invalid credentials' })

  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── POST /api/auth/user-login  (Bettor/User login) ── */
const userLogin = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' })
    }

    const user = await User.findOne({ username: username.toLowerCase() }).select('+password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact your admin.' })
    }

    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    }

    user.lastLogin = Date.now()
    await user.save({ validateBeforeSave: false })

    const token = signToken(user._id)

    res.cookie('userToken', token, {
      httpOnly: true,
      secure  : process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge  : 7 * 24 * 60 * 60 * 1000,
    })

    res.status(200).json({
      success : true,
      role    : 'user',
      token,
      user: {
        id             : user._id,
        username       : user.username,
        type           : user.type,
        cash           : user.cash,
        credit         : user.credit,
        exposure       : user.exposure,
        isActive       : user.isActive,
        bettingAllowed : user.bettingAllowed,
        lastLogin      : user.lastLogin,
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
  try {
    const a = req.admin

    /* always re-fetch from DB to get fresh dates */
    let username  = a.username
    let role      = a.role  || a.type || 'owner'
    let type      = a.type  || a.role || 'owner'
    let lastLogin = a.lastLogin  || null
    let createdAt = a.createdAt  || null

    /* if dates missing — this is a non-bettor User acting as admin */
    if (!createdAt) {
      const userDoc = await User.findById(a._id).select('createdAt lastLogin type username')
      if (userDoc) {
        createdAt = userDoc.createdAt
        lastLogin = userDoc.lastLogin
        type      = userDoc.type
        role      = userDoc.type
        username  = userDoc.username
      }
    }

    res.status(200).json({
      success: true,
      admin: {
        id       : a._id,
        username,
        role,
        type,
        lastLogin,
        createdAt,
      },
    })
  } catch (err) {
    res.status(500).json({ success:false, message: err.message })
  }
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

module.exports = { login, userLogin, logout, getMe, changePassword }
