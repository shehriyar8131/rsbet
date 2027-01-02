import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './Announcement.css'

const TYPE_OPTS = [
  { val:'info',    label:'Info',    color:'#60a5fa' },
  { val:'success', label:'Success', color:'#4ade80' },
  { val:'warning', label:'Warning', color:'#fbbf24' },
  { val:'danger',  label:'Danger',  color:'#f87171' },
]

export default function AnnouncementPage() {
  const navigate = useNavigate()
  const token    = localStorage.getItem('adminToken')

  const [admin,         setAdmin]         = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [loading,       setLoading]       = useState(true)
  const [saving,        setSaving]        = useState(false)
  const [editId,        setEditId]        = useState(null)
  const [form, setForm] = useState({ title:'', message:'', type:'info' })
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  useEffect(()=>{
    if(!token){ navigate('/User/Login'); return }
    fetch('/api/auth/me',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      .then(r=>r.json()).then(d=>{
        if(!d.success){ navigate('/User/Login'); return }
        if(d.admin?.type !== 'owner' && d.admin?.role !== 'owner'){
          toast.error('Only Owner can manage announcements')
          navigate('/Admin/Dashboard')
          return
        }
        setAdmin(d.admin)
      })
    fetchAll()
  },[])

  const fetchAll = async () => {
    try{
      const res=await fetch('/api/announcements',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      const d=await res.json()
      if(d.success) setAnnouncements(d.announcements||[])
    }catch{}
    finally{ setLoading(false) }
  }

  const save = async () => {
    if(!form.title.trim()||!form.message.trim()){toast.error('Title and message required');return}
    setSaving(true)
    try{
      const url    = editId ? `/api/announcements/${editId}` : '/api/announcements'
      const method = editId ? 'PUT' : 'POST'
      const res=await fetch(url,{
        method,
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        credentials:'include',
        body:JSON.stringify(form),
      })
      const d=await res.json()
      if(!res.ok) throw new Error(d.message)
      toast.success(editId?'Updated!':'Announcement published!')
      setForm({title:'',message:'',type:'info'})
      setEditId(null)
      fetchAll()
    }catch(err){ toast.error(err.message) }
    finally{ setSaving(false) }
  }

  const toggleActive = async (ann) => {
    try{
      const res=await fetch(`/api/announcements/${ann._id}`,{
        method:'PUT',
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        credentials:'include',
        body:JSON.stringify({isActive:!ann.isActive}),
      })
      const d=await res.json()
      if(!res.ok) throw new Error(d.message)
      fetchAll()
    }catch(err){ toast.error(err.message) }
  }

  const del = async (id) => {
    if(!window.confirm('Delete this announcement?')) return
    try{
      const res=await fetch(`/api/announcements/${id}`,{
        method:'DELETE',headers:{Authorization:`Bearer ${token}`},credentials:'include',
      })
      const d=await res.json()
      if(!res.ok) throw new Error(d.message)
      toast.success('Deleted')
      fetchAll()
    }catch(err){ toast.error(err.message) }
  }

  const startEdit = (ann) => {
    setEditId(ann._id)
    setForm({title:ann.title, message:ann.message, type:ann.type||'info'})
    window.scrollTo({top:0,behavior:'smooth'})
  }

  return (
    <AdminLayout admin={admin}>
      <div className="an-page">

        <div className="an-head">
          <h2 className="an-title">Announcements</h2>
          <p className="an-sub">Publish announcements visible to all users on their dashboard</p>
        </div>

        {/* ── FORM ── */}
        <div className="an-card">
          <div className="an-card-hd">
            <i className="bi bi-megaphone-fill"/>
            {editId ? 'Edit Announcement' : 'New Announcement'}
          </div>
          <div className="an-form">
            {/* Type pills */}
            <div className="an-fgrp">
              <label>Type</label>
              <div className="an-type-row">
                {TYPE_OPTS.map(t=>(
                  <button key={t.val} type="button"
                    className={`an-type-pill ${form.type===t.val?'an-type-pill--on':''}`}
                    style={form.type===t.val?{background:t.color,color:'#0a0018',borderColor:t.color}:{borderColor:t.color,color:t.color}}
                    onClick={()=>set('type',t.val)}
                  >{t.label}</button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="an-fgrp">
              <label>Title *</label>
              <div className="an-field">
                <i className="bi bi-type-bold"/>
                <input type="text" placeholder="Announcement title"
                  value={form.title} onChange={e=>set('title',e.target.value)}/>
              </div>
            </div>

            {/* Message */}
            <div className="an-fgrp">
              <label>Message *</label>
              <textarea className="an-textarea" rows={4}
                placeholder="Write your announcement message here…"
                value={form.message} onChange={e=>set('message',e.target.value)}/>
            </div>

            <div className="an-form-btns">
              <button className="an-save-btn" onClick={save} disabled={saving}>
                {saving
                  ? <><span className="an-spin"/> Saving…</>
                  : <><i className={`bi ${editId?'bi-check-lg':'bi-send-fill'}`}/> {editId?'Update':'Publish'}</>
                }
              </button>
              {editId && (
                <button className="an-cancel-btn" onClick={()=>{setEditId(null);setForm({title:'',message:'',type:'info'})}}>
                  <i className="bi bi-x-lg"/> Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── LIST ── */}
        <div className="an-card">
          <div className="an-card-hd"><i className="bi bi-list-ul"/> All Announcements</div>
          {loading ? (
            <div className="an-loading"><div className="an-spinner"/> Loading…</div>
          ) : announcements.length === 0 ? (
            <div className="an-empty">
              <i className="bi bi-megaphone"/>
              <p>No announcements yet</p>
            </div>
          ) : (
            <div className="an-list">
              {announcements.map(ann=>{
                const tc = TYPE_OPTS.find(t=>t.val===ann.type)?.color || '#60a5fa'
                return (
                  <div key={ann._id} className={`an-item ${!ann.isActive?'an-item--off':''}`}>
                    <div className="an-item-bar" style={{background:tc}}/>
                    <div className="an-item-body">
                      <div className="an-item-top">
                        <span className="an-item-type" style={{color:tc,borderColor:tc}}>
                          {ann.type}
                        </span>
                        <span className="an-item-title">{ann.title}</span>
                        <span className={`an-item-status ${ann.isActive?'an-status--on':'an-status--off'}`}>
                          {ann.isActive?'Active':'Inactive'}
                        </span>
                        <span className="an-item-date">
                          {new Date(ann.createdAt).toLocaleDateString('en-PK')}
                        </span>
                      </div>
                      <p className="an-item-msg">{ann.message}</p>
                    </div>
                    <div className="an-item-acts">
                      <button className="an-act an-act--edit" onClick={()=>startEdit(ann)}>
                        <i className="bi bi-pencil-fill"/>
                      </button>
                      <button className={`an-act ${ann.isActive?'an-act--deact':'an-act--act'}`}
                        onClick={()=>toggleActive(ann)}>
                        <i className={`bi ${ann.isActive?'bi-toggle-on':'bi-toggle-off'}`}/>
                      </button>
                      <button className="an-act an-act--del" onClick={()=>del(ann._id)}>
                        <i className="bi bi-trash3-fill"/>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  )
}
