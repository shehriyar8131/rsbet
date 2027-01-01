const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const UserSchema = new mongoose.Schema({
  username: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
  },
  password: {
    type: String, required: true, minlength: 6, select: false,
  },
  type: {
    type: String, enum: ['bettor', 'sub-owner', 'agent', 'subadmin'], default: 'bettor',
  },
  isActive:       { type: Boolean, default: true },
  bettingAllowed: { type: Boolean, default: true },
  cash:           { type: Number,  default: 0 },
  credit:         { type: Number,  default: 0 },
  exposure:       { type: Number,  default: 0 },
  phone:          { type: String,  default: '' },
  reference:      { type: String,  default: '' },
  note:           { type: String,  default: '' },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  lastLogin:      { type: Date },
  createdAt:      { type: Date, default: Date.now },
})

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

UserSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password)
}

module.exports = mongoose.model('User', UserSchema)
