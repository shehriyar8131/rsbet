const Admin = require('../models/Admin')

const seedAdmin = async () => {
  try {
    const exists = await Admin.findOne({ username: process.env.ADMIN_USERNAME })
    if (exists) {
      console.log('ℹ️  Admin already exists — skipping seed')
      return
    }

    await Admin.create({
      username: process.env.ADMIN_USERNAME,
      password: process.env.ADMIN_PASSWORD,
      role:     'admin',
    })

    console.log(`✅ Admin seeded: ${process.env.ADMIN_USERNAME}`)
  } catch (err) {
    console.error('❌ Seed error:', err.message)
  }
}

module.exports = seedAdmin
