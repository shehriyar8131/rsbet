const express = require('express')
const router  = express.Router()
const { login, userLogin, logout, getMe, changePassword } = require('../controllers/authController')
const { protect }     = require('../middleware/auth')
const { protectUser } = require('../middleware/userAuth')

router.post  ('/login',           login)
router.post  ('/user-login',      userLogin)
router.post  ('/logout',          protect, logout)
router.get   ('/me',              protect, getMe)
router.get   ('/user-me',         protectUser, (req, res) => {
  const u = req.user
  res.status(200).json({
    success: true,
    user: {
      id             : u._id,
      username       : u.username,
      type           : u.type,
      cash           : u.cash,
      credit         : u.credit,
      exposure       : u.exposure,
      isActive       : u.isActive,
      bettingAllowed : u.bettingAllowed,
      lastLogin      : u.lastLogin,
      createdAt      : u.createdAt,
    },
  })
})
router.put   ('/change-password', protect, changePassword)

module.exports = router
