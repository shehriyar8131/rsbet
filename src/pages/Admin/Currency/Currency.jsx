import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './Currency.css'

export default function CurrencyPage() {
  const navigate = useNavigate()
  const token    = localStorage.getItem('adminToken')
  const [admin,      setAdmin]      = useState(null)
  const [currencies, setCurrencies] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [form,       setForm]       = useState({ name:'', symbol:'', rate:1 })
  const [editId,     setEditId]     = useState(null)
  const [saving,     setSaving]     = useState(false)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  useEffect(()=>{
    if(!token){navigate('/User/Login');return}
    fetch('/api/auth/me',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      .then(r=>r.json()).then(d=>{ if(d.success) setAdmin(d.admin) })
    fetchCurrencies()
  },[])

  const fetchCurrencies = async () => {
    try{
      const res=await fetch('/api/currencies',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      const d=await res.json()
      if(d.success) setCurrencies(d.currencies||[])
    }catch{}
    finally{ setLoading(false) }
  }

  const save = async () => {
    if(!form.name.trim()){toast.error('Currency name required');return}
    setSaving(true)
    try{
      const url    = editId ? `/api/currencies/${editId}` : '/api/currencies'
      const method = editId ? 'PUT' : 'POST'
      const res=await fetch(url,{
        method,
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        credentials:'include',
        body:JSON.stringify(form),
      })
      const d=await res.json()
      if(!res.ok) throw new Error(d.message)
      toast.success(editId ? 'Updated!' : 'Currency added!')
      setForm({name:'',symbol:'',rate:1})
      setEditId(null)
      fetchCurrencies()
    }catch(err){ toast.error(err.message) }
    finally{ setSaving(false) }
  }

  const startEdit = (c) => {
    setEditId(c._id)
    setForm({name:c.name, symbol:c.symbol||'', rate:c.rate||1})
  }

  const cancelEdit = () => { setEditId(null); setForm({name:'',symbol:'',rate:1}) }

  const toggleActive = async (c) => {
    try{
      const res=await fetch(`/api/currencies/${c._id}`,{
        method:'PUT',
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        credentials:'include',
        body:JSON.stringify({isActive:!c.isActive}),
      })
      const d=await res.json()
      if(!res.ok) throw new Error(d.message)
      fetchCurrencies()
    }catch(err){ toast.error(err.message) }
  }

  const deleteCurrency = async (id) => {
    if(!window.confirm('Delete this currency?')) return
    try{
      const res=await fetch(`/api/currencies/${id}`,{
        method:'DELETE',
        headers:{Authorization:`Bearer ${token}`},credentials:'include',
      })
      const d=await res.json()
      if(!res.ok) throw new Error(d.message)
      toast.success('Deleted')
      fetchCurrencies()
    }catch(err){ toast.error(err.message) }
  }

  return (
    <AdminLayout admin={admin}>
      <div className="cy-page">

        <div className="cy-head">
          <h2 className="cy-title">Currency Management</h2>
          <p className="cy-sub">Add and manage currencies for your platform</p>
        </div>

        {/* ── ADD / EDIT FORM ── */}
        <div className="cy-card">
          <div className="cy-card-hd">
            <i className="bi bi-currency-exchange"/>
            {editId ? 'Edit Currency' : 'Add New Currency'}
          </div>
          <div className="cy-form-row">
            <div className="cy-fgrp">
              <label>Currency Name *</label>
              <div className="cy-field">
                <i className="bi bi-type-bold"/>
                <input type="text" placeholder="e.g. PKR, USD, INR"
                  value={form.name} onChange={e=>set('name',e.target.value.toUpperCase())}/>
              </div>
            </div>
            <div className="cy-fgrp">
              <label>Symbol</label>
              <div className="cy-field">
                <i className="bi bi-currency-dollar"/>
                <input type="text" placeholder="e.g. ₨, $, ₹"
                  value={form.symbol} onChange={e=>set('symbol',e.target.value)}/>
              </div>
            </div>
            <div className="cy-fgrp">
              <label>Rate (vs PKR base)</label>
              <div className="cy-field">
                <i className="bi bi-graph-up"/>
                <input type="number" min="0" step="0.0001" placeholder="1"
                  value={form.rate} onChange={e=>set('rate',e.target.value)}/>
              </div>
            </div>
            <div className="cy-fgrp cy-fgrp--btn">
              <button className="cy-save-btn" onClick={save} disabled={saving}>
                {saving
                  ? <><span className="cy-spin"/> Saving…</>
                  : <><i className={`bi ${editId?'bi-check-lg':'bi-plus-lg'}`}/>
                    {editId?'Update':'Add Currency'}</>
                }
              </button>
              {editId && (
                <button className="cy-cancel-btn" onClick={cancelEdit}>
                  <i className="bi bi-x-lg"/> Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── CURRENCIES TABLE ── */}
        <div className="cy-card">
          <div className="cy-card-hd"><i className="bi bi-list-ul"/> All Currencies</div>
          {loading ? (
            <div className="cy-loading"><div className="cy-spinner"/> Loading…</div>
          ) : currencies.length === 0 ? (
            <div className="cy-empty">
              <i className="bi bi-currency-exchange"/>
              <p>No currencies added yet</p>
            </div>
          ) : (
            <div className="cy-twrap">
              <table className="cy-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Symbol</th>
                    <th>Rate</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currencies.map((c,i)=>(
                    <tr key={c._id}>
                      <td className="cy-num">{i+1}</td>
                      <td><span className="cy-name">{c.name}</span></td>
                      <td><span className="cy-symbol">{c.symbol||'—'}</span></td>
                      <td>{Number(c.rate).toFixed(4)}</td>
                      <td>
                        <span className={`cy-badge ${c.isActive?'cy-badge--on':'cy-badge--off'}`}>
                          {c.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="cy-acts">
                          <button className="cy-act cy-act--edit" onClick={()=>startEdit(c)}>
                            <i className="bi bi-pencil-fill"/>
                          </button>
                          <button
                            className={`cy-act ${c.isActive?'cy-act--deact':'cy-act--act'}`}
                            onClick={()=>toggleActive(c)}
                            title={c.isActive?'Deactivate':'Activate'}
                          >
                            <i className={`bi ${c.isActive?'bi-toggle-on':'bi-toggle-off'}`}/>
                          </button>
                          <button className="cy-act cy-act--del" onClick={()=>deleteCurrency(c._id)}>
                            <i className="bi bi-trash3-fill"/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  )
}
