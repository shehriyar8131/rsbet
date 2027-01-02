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

    /* try Admin model first */
    let admin = await Admin.findById(decoded.id).select('+createdAt +lastLogin')

    /* if not found in Admin, try non-bettor User model */
    if (!admin) {
      const user = await User.findById(decoded.id)
      if (user && user.type !== 'bettor') {
        /* wrap user into req.admin shape so all controllers work unchanged */
        req.admin = {
          _id      : user._id,
          username : user.username,
          role     : user.type,
          type     : user.type,
        }
        return next()
      }
      return res.status(401).json({ success:false, message:'Not authorized' })
    }

    req.admin = admin
    next()
  } catch {
    return res.status(401).json({ success:false, message:'Token invalid or expired' })
  }
}

module.exports = { protect }
