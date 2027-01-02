const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

/* ─────────────────────────────────────────────────────
   Full hierarchy:
   owner → sub-owner → super-company → company →
   super-admin → admin → super-partner → partner →
   sub-partner → super-master → master → agent → bettor
───────────────────────────────────────────────────── */

const HIERARCHY = [
  'owner',
  'sub-owner',
  'super-company',
  'company',
  'super-admin',
  'admin',
  'super-partner',
  'partner',
  'sub-partner',
  'super-master',
  'master',
  'agent',
  'bettor',
]

/* types a given role can create (next levels + bettor always) */
const ALLOWED_CHILDREN = {
  'owner'         : ['sub-owner',     'bettor'],
  'sub-owner'     : ['super-company', 'bettor'],
  'super-company' : ['company',       'bettor'],
  'company'       : ['super-admin',   'bettor'],
  'super-admin'   : ['admin',         'bettor'],
  'admin'         : ['super-partner', 'bettor'],
  'super-partner' : ['partner',       'bettor'],
  'partner'       : ['sub-partner',   'bettor'],
  'sub-partner'   : ['super-master',  'bettor'],
  'super-master'  : ['master',        'bettor'],
  'master'        : ['agent',         'bettor'],
  'agent'         : ['bettor'],
  'bettor'        : [],
}

const UserSchema = new mongoose.Schema({
  username: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
  },
  password: {
    type: String, required: true, minlength: 6, select: false,
  },
  type: {
    type    : String,
    enum    : HIERARCHY,
    default : 'bettor',
  },
  isActive:       { type: Boolean, default: true },
  bettingAllowed: { type: Boolean, default: true },
  cash:           { type: Number,  default: 0 },
  credit:         { type: Number,  default: 0 },
  exposure:       { type: Number,  default: 0 },
  share:          { type: Number,  default: 0 },
  phone:          { type: String,  default: '' },
  reference:      { type: String,  default: '' },
  note:           { type: String,  default: '' },
  currency:       { type: String,  default: 'PKR' },
  plainPassword:  { type: String,  default: '' },  // plain text copy for admin view
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',  default: null },
  createdByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  createdByUser:  { type: mongoose.Schema.Types.ObjectId, ref: 'User',  default: null },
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
module.exports.HIERARCHY       = HIERARCHY
module.exports.ALLOWED_CHILDREN = ALLOWED_CHILDREN
