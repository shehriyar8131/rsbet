const User                 = require('../models/User')
const { ALLOWED_CHILDREN } = require('../models/User')

/* ── helper: match both old + new creator fields ── */
const ownerQuery = (adminId) => ({
  $or: [
    { createdByAdmin: adminId },
    { createdBy:      adminId },
    { createdByUser:  adminId },
  ],
})

/* ── recursive: delete user + entire downline ── */
const deleteDownline = async (userId) => {
  /* find ALL direct children — check every possible parent field */
  const children = await User.find({
    $or: [
      { createdByAdmin : userId },
      { createdByUser  : userId },
      { createdBy      : userId },
    ],
  }).select('_id')

  /* recurse into each child first (depth-first) */
  for (const child of children) {
    await deleteDownline(child._id)
  }

  /* now delete this user */
  await User.findByIdAndDelete(userId)
}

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

    const creatorType  = req.admin?.type || req.admin?.role || 'owner'
    const allowedTypes = ALLOWED_CHILDREN[creatorType] || ALLOWED_CHILDREN['owner']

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
      plainPassword  : password,   // store plain for admin view
      type           : type || 'bettor',
      isActive       : isActive       !== undefined ? isActive       : true,
      bettingAllowed : bettingAllowed !== undefined ? bettingAllowed : true,
      phone, reference, note,
      cash           : cash   || 0,
      credit         : credit || 0,
      share          : share  !== undefined ? Number(share) : 0,
      /* store correct parent reference based on who is creating */
      createdByAdmin : req.admin.isUserModel ? null          : req.admin._id,
      createdByUser  : req.admin.isUserModel ? req.admin._id : null,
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
      .select('-password')   // bcrypt hash hide, plainPassword shown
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
    const isOwner = req.admin?.type === 'owner' || req.admin?.role === 'owner'

    const user = await User.findOne({ _id: req.params.id, ...ownerQuery(req.admin._id) })
    if (!user) return res.status(404).json({ success:false, message:'User not found' })

    const {
      username, type, credit, share, status,
      isActive, bettingAllowed, phone, reference, note,
      password, uplinkLimit, unlimitedBalance, autoDeposit,
      currency,
    } = req.body

    if (isOwner) {
      /* owner can change everything */
      if (username)                user.username         = username.toLowerCase().trim()
      if (type)                    user.type             = type
      if (credit    !== undefined) user.credit           = Number(credit)
      if (share     !== undefined) user.share            = Number(share)
      if (status)                  user.isActive         = status === 'active'
      if (isActive  !== undefined) user.isActive         = Boolean(isActive)
      if (bettingAllowed !== undefined) user.bettingAllowed = Boolean(bettingAllowed)
      if (phone     !== undefined) user.phone            = phone
      if (reference !== undefined) user.reference        = reference
      if (note      !== undefined) user.note             = note
      if (currency  !== undefined) user.currency         = currency
      if (uplinkLimit !== undefined) user.uplinkLimit    = Number(uplinkLimit)
      if (unlimitedBalance !== undefined) user.unlimitedBalance = Boolean(unlimitedBalance)
      if (autoDeposit !== undefined) user.autoDeposit    = Boolean(autoDeposit)
    }
    /* non-owner: only password change allowed */
    if (password && password.length >= 6) {
      user.password      = password
      user.plainPassword = password
    }

    await user.save()
    res.status(200).json({ success:true, user })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── DELETE /api/users/:id — deletes user + entire downline ── */
const deleteUser = async (req, res) => {
  try {
    /* only owner can delete */
    if (req.admin?.type !== 'owner' && req.admin?.role !== 'owner') {
      return res.status(403).json({ success:false, message:'Only Owner can delete users' })
    }

    const user = await User.findOne({ _id: req.params.id, ...ownerQuery(req.admin._id) })
    if (!user) return res.status(404).json({ success:false, message:'User not found' })

    /* recursive delete */
    await deleteDownline(user._id)

    res.status(200).json({ success:true, message:'User and entire downline deleted' })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── GET /api/users/:id/downline — direct children of a user ── */
const getUserDownline = async (req, res) => {
  try {
    const users = await User.find({
      $or: [
        { createdByUser  : req.params.id },
        { createdByAdmin : req.params.id },
        { createdBy      : req.params.id },
      ]
    }).select('-password').sort({ createdAt: -1 })
    res.status(200).json({ success:true, users })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

/* ── GET /api/users/:id/password — return plain password for admin view ── */
const getUserPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id, ...ownerQuery(req.admin._id)
    }).select('+password')
    if (!user) return res.status(404).json({ success:false, message:'User not found' })
    /* we cannot unhash bcrypt — return masked placeholder */
    res.status(200).json({ success:true, hasPassword: !!user.password })
  } catch (err) {
    res.status(500).json({ success:false, message:err.message })
  }
}

module.exports = { createUser, getUsers, getUser, toggleStatus, updateUser, deleteUser, getUserDownline, getUserPassword }
