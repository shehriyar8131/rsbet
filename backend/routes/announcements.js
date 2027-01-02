const express      = require('express')
const router       = express.Router()
const { getAnnouncements, addAnnouncement, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController')
const { protect }      = require('../middleware/auth')
const { protectUser }  = require('../middleware/userAuth')

/* GET — both admin token AND user token can fetch */
const flexProtect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1] || req.cookies?.adminToken || req.cookies?.userToken
  if (!token) return res.status(401).json({ success:false, message:'Not authorized' })
  /* try protect first (admin), then protectUser */
  req.headers.authorization = `Bearer ${token}`
  protect(req, res, (err) => {
    if (!err) return next()
    protectUser(req, res, next)
  })
}

router.get   ('/',    flexProtect, getAnnouncements)
router.post  ('/',    protect,     addAnnouncement)
router.put   ('/:id', protect,     updateAnnouncement)
router.delete('/:id', protect,     deleteAnnouncement)

module.exports = router
