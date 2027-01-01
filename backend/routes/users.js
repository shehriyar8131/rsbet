const express = require('express')
const router  = express.Router()
const { createUser, getUsers, getUser, toggleStatus } = require('../controllers/userController')
const { protect } = require('../middleware/auth')

router.post  ('/',                protect, createUser)
router.get   ('/',                protect, getUsers)
router.get   ('/:id',             protect, getUser)
router.put   ('/:id/toggle-status', protect, toggleStatus)

module.exports = router
