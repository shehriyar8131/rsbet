const Currency = require('../models/Currency')

/* GET /api/currencies */
const getCurrencies = async (req, res) => {
  try {
    const currencies = await Currency.find().sort({ createdAt: 1 })
    res.status(200).json({ success:true, currencies })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

/* POST /api/currencies */
const addCurrency = async (req, res) => {
  try {
    const { name, symbol, rate } = req.body
    if (!name) return res.status(400).json({ success:false, message:'Currency name required' })
    const exists = await Currency.findOne({ name: name.toUpperCase().trim() })
    if (exists) return res.status(400).json({ success:false, message:'Currency already exists' })
    const currency = await Currency.create({ name, symbol, rate: rate||1 })
    res.status(201).json({ success:true, currency })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

/* PUT /api/currencies/:id */
const updateCurrency = async (req, res) => {
  try {
    const { name, symbol, rate, isActive } = req.body
    const currency = await Currency.findById(req.params.id)
    if (!currency) return res.status(404).json({ success:false, message:'Not found' })
    if (name     !== undefined) currency.name     = name.toUpperCase().trim()
    if (symbol   !== undefined) currency.symbol   = symbol
    if (rate     !== undefined) currency.rate     = Number(rate)
    if (isActive !== undefined) currency.isActive = Boolean(isActive)
    await currency.save()
    res.status(200).json({ success:true, currency })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

/* DELETE /api/currencies/:id */
const deleteCurrency = async (req, res) => {
  try {
    await Currency.findByIdAndDelete(req.params.id)
    res.status(200).json({ success:true, message:'Deleted' })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

module.exports = { getCurrencies, addCurrency, updateCurrency, deleteCurrency }
