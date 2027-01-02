const express = require('express')
const router  = express.Router()
const { getCurrencies, addCurrency, updateCurrency, deleteCurrency } = require('../controllers/currencyController')
const { protect } = require('../middleware/auth')

router.get   ('/',     protect, getCurrencies)
router.post  ('/',     protect, addCurrency)
router.put   ('/:id',  protect, updateCurrency)
router.delete('/:id',  protect, deleteCurrency)

module.exports = router
