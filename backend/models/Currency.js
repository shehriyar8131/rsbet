const mongoose = require('mongoose')

const CurrencySchema = new mongoose.Schema({
  name     : { type:String, required:true, unique:true, trim:true, uppercase:true },
  symbol   : { type:String, default:'' },
  rate     : { type:Number, default:1 },   // rate vs PKR (base)
  isActive : { type:Boolean, default:true },
  createdAt: { type:Date, default:Date.now },
})

module.exports = mongoose.model('Currency', CurrencySchema)
