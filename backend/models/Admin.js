const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const AdminSchema = new mongoose.Schema({
  username: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
  },
  password: {
    type: String, required: true, minlength: 6, select: false,
  },
  role: {
    type   : String,
    default: 'owner',
  },
  type: {
    type   : String,
    default: 'owner',
  },
  share: {
    type   : Number,
    default: 100,     // owner has 100% share by default
  },
  currency: {
    type   : String,
    default: '',
  },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
})

// Hash password before save
AdminSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})
AdminSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password)
}

module.exports = mongoose.model('Admin', AdminSchema)
