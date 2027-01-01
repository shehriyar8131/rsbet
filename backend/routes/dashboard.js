const express  = require('express')
const router   = express.Router()
const { protect } = require('../middleware/auth')

/* ── GET /api/dashboard/stats ── */
router.get('/stats', protect, async (req, res) => {
  try {
    // placeholder stats — extend with real models later
    res.status(200).json({
      success: true,
      stats: {
        totalUsers:   0,
        activeUsers:  0,
        totalBets:    0,
        revenue:      0,
        lastUpdated:  new Date(),
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
