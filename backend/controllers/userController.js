const User = require('../models/User')

/* ── POST /api/users  — create user ── */
const createUser = async (req, res) => {
  try {
    const { username, password, type, isActive, bettingAllowed, phone, reference, note, cash, credit } = req.body

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' })
    }

    const exists = await User.findOne({ username: username.toLowerCase() })
    if (exists) {
      return res.status(400).json({ success: false, message: 'Username already taken' })
    }

    const user = await User.create({
      username, password, type, isActive, bettingAllowed,
      phone, reference, note,
      cash: cash || 0, credit: credit || 0,
      createdBy: req.admin._id,
    })

    res.status(201).json({
      success: true,
      user: {
        _id:            user._id,
        username:       user.username,
        type:           user.type,
        isActive:       user.isActive,
        bettingAllowed: user.bettingAllowed,
        cash:           user.cash,
        credit:         user.credit,
        exposure:       user.exposure,
        phone:          user.phone,
        reference:      user.reference,
        createdAt:      user.createdAt,
        lastLogin:      user.lastLogin,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

/* ── GET /api/users  — list all users ── */
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ createdBy: req.admin._id })
      .select('-password')
      .sort({ createdAt: -1 })

    res.status(200).json({ success: true, users })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

/* ── GET /api/users/:id ── */
const getUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, createdBy: req.admin._id }).select('-password')
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    res.status(200).json({ success: true, user })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

/* ── PUT /api/users/:id/toggle-status ── */
const toggleStatus = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, createdBy: req.admin._id })
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    user.isActive = !user.isActive
    await user.save()
    res.status(200).json({ success: true, isActive: user.isActive })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

/* ── PUT /api/users/:id  — update user ── */
const updateUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, createdBy: req.admin._id })
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    const { username, type, credit, share, status } = req.body
    if (username) user.username = username.toLowerCase().trim()
    if (type)     user.type     = type
    if (credit !== undefined) user.credit = Number(credit)
    if (share  !== undefined) user.share  = Number(share)
    if (status) user.isActive = status === 'active'

    await user.save()
    res.status(200).json({ success: true, user })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

/* ── DELETE /api/users/:id ── */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, createdBy: req.admin._id })
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    res.status(200).json({ success: true, message: 'User deleted' })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

module.exports = { createUser, getUsers, getUser, toggleStatus, updateUser, deleteUser }
