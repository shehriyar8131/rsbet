const Announcement = require('../models/Announcement')

const isOwner = (req) => req.admin?.type === 'owner' || req.admin?.role === 'owner'

/* GET /api/announcements — all users can fetch */
const getAnnouncements = async (req, res) => {
  try {
    const list = await Announcement.find().sort({ createdAt: -1 })
    res.status(200).json({ success:true, announcements:list })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

/* POST /api/announcements — owner only */
const addAnnouncement = async (req, res) => {
  try {
    if (!isOwner(req)) return res.status(403).json({ success:false, message:'Owner only' })
    const { title, message, type } = req.body
    if (!title || !message) return res.status(400).json({ success:false, message:'Title and message required' })
    const ann = await Announcement.create({ title, message, type:type||'info', createdBy:req.admin._id })
    res.status(201).json({ success:true, announcement:ann })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

/* PUT /api/announcements/:id — owner only */
const updateAnnouncement = async (req, res) => {
  try {
    if (!isOwner(req)) return res.status(403).json({ success:false, message:'Owner only' })
    const ann = await Announcement.findById(req.params.id)
    if (!ann) return res.status(404).json({ success:false, message:'Not found' })
    const { title, message, type, isActive } = req.body
    if (title    !== undefined) ann.title    = title
    if (message  !== undefined) ann.message  = message
    if (type     !== undefined) ann.type     = type
    if (isActive !== undefined) ann.isActive = Boolean(isActive)
    await ann.save()
    res.status(200).json({ success:true, announcement:ann })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

/* DELETE /api/announcements/:id — owner only */
const deleteAnnouncement = async (req, res) => {
  try {
    if (!isOwner(req)) return res.status(403).json({ success:false, message:'Owner only' })
    await Announcement.findByIdAndDelete(req.params.id)
    res.status(200).json({ success:true, message:'Deleted' })
  } catch(err) { res.status(500).json({ success:false, message:err.message }) }
}

module.exports = { getAnnouncements, addAnnouncement, updateAnnouncement, deleteAnnouncement }
