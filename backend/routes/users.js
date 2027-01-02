const express = require('express')
const router  = express.Router()
const {
  createUser, getUsers, getUser,
  toggleStatus, updateUser, deleteUser,
  getUserDownline,
} = require('../controllers/userController')
const { protect } = require('../middleware/auth')

router.post  ('/',                  protect, createUser)
router.get   ('/',                  protect, getUsers)
router.get   ('/:id/downline',      protect, getUserDownline)   // must be before /:id
router.get   ('/:id',               protect, getUser)
router.put   ('/:id/toggle-status', protect, toggleStatus)
router.put   ('/:id',               protect, updateUser)
router.delete('/:id',               protect, deleteUser)

module.exports = router
