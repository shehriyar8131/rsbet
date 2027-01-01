const User             = require('../models/User')
const { ALLOWED_CHILDREN } = require('../models/User')

/* helper — match both old (createdBy) and new (createdByAdmin) field */
const ownerQuery = (adminId) => ({
  $or: [
    { createdByAdmin: adminId },
    { createdBy:      adminId },
  ],
})

/* ── POST /api/users ── */
const createUser = async (req, res) => {
  try {
    const {
      username, password, type,
      isActive, bettingAllowed,
      phone, reference, note,
      cash, credit, share,
    } = req.body

    if (!username || !password)
      return res.status(400).json({ success:false, message:'Username and password required' })

    const creatorType  = req.admin?.type || 'owner'
    const allowedTypes = ALLOWED_CHILDREN[creatorType] || []

    if (!allowedTypes.includes(type || 'bettor'))
      return res.status(400).json({
        success : false,
        message : `As "${creatorType}" you can only create: ${allowedTypes.join(', ')}`,
      })

    const exists = await User.findOne({ username: username.toLowerCase() })
    if (exists)
      return res.status(400).json({ success:false, message:'Username already taken' })

    const user = await User.create({
      username, password,
      type           : type || 'bettor',
      isActive       : isActive       !== undefined ? isActive       : true,
      bettingAllowed : bettingAllowed !== undefined ? bettingAllowed : true,
      phone, reference, note,
      cash           : cash   || 0,
      credit         : credit || 0,
      share          : share  || 0,
      createdByAdmin : req.admin._id,
    })

    res.status(201).json({ success:true, user })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── GET /api/users ── */
const getUsers = async (req, res) => {
  try {
    const users = await User
      .find(ownerQuery(req.admin._id))
      .select('-password')
      .sort({ createdAt: -1 })
    res.status(200).json({ success:true, users })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── GET /api/users/:id ── */
const getUser = async (req, res) => {
  try {
    const user = await User
      .findOne({ _id: req.params.id, ...ownerQuery(req.admin._id) })
      .select('-password')
    if (!user) return res.status(404).json({ success:false, message:'User not found' })
    res.status(200).json({ success:true, user })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── PUT /api/users/:id/toggle-status ── */
const toggleStatus = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, ...ownerQuery(req.admin._id) })
    if (!user) return res.status(404).json({ success:false, message:'User not found' })
    user.isActive = !user.isActive
    await user.save()
    res.status(200).json({ success:true, isActive:user.isActive })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── PUT /api/users/:id ── */
const updateUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, ...ownerQuery(req.admin._id) })
    if (!user) return res.status(404).json({ success:false, message:'User not found' })

    const { username, type, credit, share, status } = req.body
    if (username)             user.username = username.toLowerCase().trim()
    if (type)                 user.type     = type
    if (credit !== undefined) user.credit   = Number(credit)
    if (share  !== undefined) user.share    = Number(share)
    if (status)               user.isActive = status === 'active'

    await user.save()
    res.status(200).json({ success:true, user })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── DELETE /api/users/:id ── */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, ...ownerQuery(req.admin._id) })
    if (!user) return res.status(404).json({ success:false, message:'User not found' })
    res.status(200).json({ success:true, message:'User deleted' })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

module.exports = { createUser, getUsers, getUser, toggleStatus, updateUser, deleteUser }
