const jwt   = require('jsonwebtoken')
const Admin = require('../models/Admin')
const User  = require('../models/User')

const protect = async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer '))
    token = req.headers.authorization.split(' ')[1]
  else if (req.cookies?.adminToken)
    token = req.cookies.adminToken

  if (!token)
    return res.status(401).json({ success:false, message:'Not authorized, no token' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    /* ── try Admin model first ── */
    const admin = await Admin.findById(decoded.id)
    if (admin) {
      /* patch missing type — old seeded admins may not have it */
      if (!admin.type) {
        admin.type = 'owner'
        await admin.save({ validateBeforeSave: false })
      }
      req.admin = admin
      return next()
    }

    /* ── try non-bettor User model ── */
    const user = await User.findById(decoded.id)
    if (user && user.type !== 'bettor') {
      req.admin = {
        _id          : user._id,
        username     : user.username,
        role         : user.type,
        type         : user.type,
        share        : user.share,
        createdAt    : user.createdAt,
        lastLogin    : user.lastLogin,
        isUserModel  : true,   // flag: this is a User, not an Admin
      }
      return next()
    }
        lastLogin: user.lastLogin,
      }
      return next()
    }

    return res.status(401).json({ success:false, message:'Not authorized' })

  } catch {
    return res.status(401).json({ success:false, message:'Token invalid or expired' })
  }
}

module.exports = { protect }
