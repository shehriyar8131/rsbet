import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './EditUser.css'

const cap = s => s ? s.charAt(0).toUpperCase()+s.slice(1) : ''

const TYPE_LABELS = {
  'owner':'Owner','sub-owner':'Sub-Owner','super-company':'Super Company',
  'company':'Company','super-admin':'Super Admin','admin':'Admin',
  'super-partner':'Super Partner','partner':'Partner','sub-partner':'Sub-Partner',
  'super-master':'Super Master','master':'Master','agent':'Agent','bettor':'Bettor',
}

/* all types in hierarchy order */
const ALL_TYPES = [
  'owner','sub-owner','super-company','company','super-admin','admin',
  'super-partner','partner','sub-partner','super-master','master','agent','bettor',
]

const MAX_BET_LIMITS = {
  cricket:5000000, fancy:200000, bookmaker:5000000,
  soccer:500000, tennis:500000, horseRacing:100000,
  greyhound:100000, casino:25000, crashGames:25000, teenPattiStudio:25000,
}
const BET_LABELS = {
  cricket:'Cricket', fancy:'Fancy', bookmaker:'Bookmaker',
  soccer:'Soccer', tennis:'Tennis', horseRacing:'Horse Racing',
  greyhound:'Greyhound', casino:'Casino', crashGames:'Crash Games',
  teenPattiStudio:'TeenPatti Studio',
}

export default function EditUser() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const token    = localStorage.getItem('adminToken')

  const [admin,      setAdmin]      = useState(null)
  const [user,       setUser]       = useState(null)
  const [currencies, setCurrencies] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [saving,     setSaving]     = useState(false)
  const [showPass,   setShowPass]   = useState(false)

  const [form, setForm] = useState({
    username:'', type:'', credit:0, share:0, currency:'',
    isActive:false, bettingAllowed:false, autoDeposit:false,
    unlimitedBalance:false, uplinkLimit:-1,
    phone:'', reference:'', note:'', password:'', plainPassword:'',
    maxBets:{ ...Object.fromEntries(Object.keys(MAX_BET_LIMITS).map(k=>[k, MAX_BET_LIMITS[k]])) },
  })

  const set    = (k,v) => setForm(f=>({...f,[k]:v}))
  const setBet = (k,v) => setForm(f=>({...f,maxBets:{...f.maxBets,[k]:Number(v)}}))

  /* creator's share limit */
  const creatorShare = admin?.type === 'owner' || !admin?.type
    ? 100
    : Number(admin?.share ?? 0)

  const isAdminType = form.type !== '' && form.type !== 'bettor'
  const isOwner     = admin?.type === 'owner' || admin?.role === 'owner'

  useEffect(()=>{
    if(!token){ navigate('/User/Login'); return }
    fetch('/api/auth/me',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      .then(r=>r.json()).then(d=>{
        if(d.success) setAdmin(d.admin)
      }).catch(()=>{})
    fetch('/api/currencies',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      .then(r=>r.json()).then(d=>{ if(d.success) setCurrencies((d.currencies||[]).filter(c=>c.isActive)) })
      .catch(()=>{})
    fetchUser()
  },[id])

  const fetchUser = async () => {
    try{
      const res = await fetch(`/api/users/${id}`,{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      const d   = await res.json()
      if(!res.ok) throw new Error(d.message)
      setUser(d.user)
      setForm(f=>({
        ...f,
        username        : d.user.username         || '',
        type            : d.user.type             || '',
        credit          : d.user.credit           || 0,
        share           : d.user.share            || 0,
        currency        : d.user.currency         || '',
        isActive        : d.user.isActive         ?? false,
        bettingAllowed  : d.user.bettingAllowed   ?? false,
        autoDeposit     : d.user.autoDeposit      ?? false,
        unlimitedBalance: d.user.unlimitedBalance ?? false,
        uplinkLimit     : d.user.uplinkLimit      ?? -1,
        phone           : d.user.phone            || '',
        reference       : d.user.reference        || '',
        note            : d.user.note             || '',
        plainPassword   : d.user.plainPassword    || '',
        password        : '',
      }))
    }catch(err){
      toast.error(err.message||'User not found')
      navigate('/Admin/Users')
    }finally{ setLoading(false) }
  }

  const save = async () => {
    setSaving(true)
    try{
      const payload = {...form}
      if(!payload.password) delete payload.password
      delete payload.plainPassword
      const res = await fetch(`/api/users/${id}`,{
        method:'PUT',
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        credentials:'include',
        body:JSON.stringify(payload),
      })
      const d = await res.json()
      if(!res.ok) throw new Error(d.message)
      toast.success('User updated!')
      fetchUser()  // refresh plainPassword after save
    }catch(err){ toast.error(err.message) }
    finally{ setSaving(false) }
  }

  if(loading) return (
    <AdminLayout admin={admin}>
      <div className="eu-loading"><div className="eu-spinner"/><span>Loading…</span></div>
    </AdminLayout>
  )

  return (
    <AdminLayout admin={admin}>
      <div className="eu-page">

        {/* ── TOP TABS ── */}
        <div className="eu-tabs">
          {['Edit User','Ledger','Bets','Profit Loss','Current Position'].map((t,i)=>(
            <button key={t} className={`eu-tab ${i===0?'eu-tab--on':''}`}>{t}</button>
          ))}
          <span className="eu-tabs-username">{cap(user?.username)}</span>
        </div>

        {/* ── BREADCRUMB ── */}
        <div className="eu-breadcrumb">
          <Link to="/Admin/Users" className="eu-bc-link">← Back to Users</Link>
          <span className="eu-bc-title">
            {isOwner ? 'Edit' : 'View'} {cap(user?.username)}
          </span>
          {!isOwner && (
            <span className="eu-readonly-badge">
              <i className="bi bi-eye-fill"/> View Only
            </span>
          )}
        </div>

        <div className="eu-body">

          {/* ══ LEFT PANEL ══ */}
          <div className="eu-panel">
            <div className="eu-panel-hd">Edit Client — <strong>{cap(user?.username)}</strong></div>
            <div className="eu-rows">

              {/* ID */}
              <div className="eu-row">
                <label>ID</label>
                <span className="eu-id">{user?._id}</span>
              </div>

              {/* Username */}
              <div className="eu-row">
                <label>Username</label>
                <div className={`eu-field-box ${!isOwner?'eu-field-box--ro':''}`}>
                  <input className="eu-inp" value={form.username}
                    onChange={e=>isOwner && set('username',e.target.value)}
                    readOnly={!isOwner}
                    placeholder="Username"/>
                  {isOwner && (
                    <button className="eu-field-btn" title="Edit username">
                      <i className="bi bi-pencil-fill"/>
                    </button>
                  )}
                </div>
              </div>

              {/* Type — editable dropdown */}
              <div className="eu-row">
                <label>Type</label>
                {isOwner ? (
                  <div className="eu-field-box">
                    <select className="eu-select" value={form.type}
                      onChange={e=>{set('type',e.target.value); set('share','');}}>
                      <option value="">— Select Type —</option>
                      {ALL_TYPES.filter(t => t !== 'owner').map(t=>(
                        <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="eu-val">{TYPE_LABELS[form.type]||form.type}</span>
                )}
              </div>

              {/* Currency */}
              <div className="eu-row">
                <label>Currency</label>
                {isOwner && currencies.length > 0 ? (
                  <div className="eu-field-box">
                    <select className="eu-select" value={form.currency}
                      onChange={e=>set('currency',e.target.value)}>
                      <option value="">— Select Currency —</option>
                      {currencies.map(c=>(
                        <option key={c._id} value={c.name}>
                          {c.name}{c.symbol?` (${c.symbol})`:''}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="eu-val eu-dim">
                    {form.currency || '—'}
                    {isOwner && !form.currency &&
                      <Link to="/Admin/Add/Currency" className="eu-add-link"> Add Currency</Link>
                    }
                  </span>
                )}
              </div>

              {/* Password */}
              <div className="eu-row">
                <label>Password</label>
                <div className="eu-pass-col">
                  {/* current password — ONLY owner can see */}
                  {isOwner && form.plainPassword && (
                    <div className="eu-current-pass">
                      <span className="eu-curr-lbl">Current:</span>
                      <div className="eu-field-box eu-field-box--sm">
                        <input className="eu-inp" type={showPass?'text':'password'}
                          value={form.plainPassword} readOnly/>
                        <button className="eu-field-btn" type="button"
                          onClick={()=>setShowPass(p=>!p)}>
                          <i className={`bi ${showPass?'bi-eye-slash-fill':'bi-eye-fill'}`}/>
                        </button>
                      </div>
                    </div>
                  )}
                  {/* new password — both owner and non-owner can change their own */}
                  <div className="eu-field-box">
                    <input className="eu-inp" type={showPass?'text':'password'}
                      placeholder="New password (leave blank to keep)"
                      value={form.password} onChange={e=>set('password',e.target.value)}/>
                    <button className="eu-field-btn" type="button"
                      onClick={()=>setShowPass(p=>!p)}>
                      <i className={`bi ${showPass?'bi-eye-slash-fill':'bi-eye-fill'}`}/>
                    </button>
                  </div>
                </div>
              </div>

              {/* Downline Share — only for non-bettor */}
              {isAdminType && (
                <div className="eu-row">
                  <label>
                    Downline Share
                    {isOwner && <span className="eu-lbl-hint"> (max {creatorShare}%)</span>}
                  </label>
                  <div className="eu-share-col">
                    <div className={`eu-field-box eu-field-box--sm ${!isOwner?'eu-field-box--ro':''}`}>
                      <input className="eu-inp" type="number"
                        min="0" max={creatorShare} step="1"
                        placeholder="0"
                        value={form.share}
                        readOnly={!isOwner}
                        onChange={e=>{
                          if(!isOwner) return
                          const v = Math.min(Math.max(0,Number(e.target.value)),creatorShare)
                          set('share', v)
                        }}/>
                      <span className="eu-pct-badge">%</span>
                    </div>
                    {isOwner && (
                      <span className="eu-share-hint-txt">
                        Max allowed: 0 – {creatorShare}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* IsActive */}
              <div className="eu-row">
                <label>IsActive</label>
                <label className={`eu-check ${!isOwner?'eu-check--ro':''}`}>
                  <input type="checkbox" checked={form.isActive} disabled={!isOwner}
                    onChange={e=>isOwner&&set('isActive',e.target.checked)}/>
                  <span className="eu-check-box"/>
                </label>
              </div>

              {/* Betting Allowed */}
              <div className="eu-row">
                <label>Betting Allowed</label>
                <label className={`eu-check ${!isOwner?'eu-check--ro':''}`}>
                  <input type="checkbox" checked={form.bettingAllowed} disabled={!isOwner}
                    onChange={e=>isOwner&&set('bettingAllowed',e.target.checked)}/>
                  <span className="eu-check-box"/>
                </label>
              </div>

              {/* Auto Deposit */}
              <div className="eu-row">
                <label>Auto Deposit/Withdraw<br/><small>(for downline)</small></label>
                <label className={`eu-check ${!isOwner?'eu-check--ro':''}`}>
                  <input type="checkbox" checked={form.autoDeposit} disabled={!isOwner}
                    onChange={e=>isOwner&&set('autoDeposit',e.target.checked)}/>
                  <span className="eu-check-box"/>
                </label>
              </div>

              {/* Upline Limit */}
              <div className="eu-row">
                <label>Upline Limit</label>
                <input className="eu-inp eu-inp--sm" type="number"
                  value={form.uplinkLimit} readOnly={!isOwner}
                  onChange={e=>isOwner&&set('uplinkLimit',e.target.value)}/>
              </div>
              <p className="eu-hint">-1 = Unlimited. When this account owes its upline this much, its users can't bet.</p>

              {/* Unlimited Balance */}
              <div className="eu-row">
                <label>Unlimited Balance</label>
                <label className={`eu-check ${!isOwner?'eu-check--ro':''}`}>
                  <input type="checkbox" checked={form.unlimitedBalance} disabled={!isOwner}
                    onChange={e=>isOwner&&set('unlimitedBalance',e.target.checked)}/>
                  <span className="eu-check-box"/>
                  <span className="eu-check-lbl">Can give any credit / cash to its users</span>
                </label>
              </div>

              {/* Phone */}
              <div className="eu-row">
                <label>Phone</label>
                <input className="eu-inp" type="tel" value={form.phone}
                  readOnly={!isOwner}
                  onChange={e=>isOwner&&set('phone',e.target.value)}/>
              </div>

              {/* Reference */}
              <div className="eu-row">
                <label>Reference</label>
                <input className="eu-inp" value={form.reference}
                  readOnly={!isOwner}
                  onChange={e=>isOwner&&set('reference',e.target.value)}/>
              </div>

              {/* Notes */}
              <div className="eu-row eu-row--top">
                <label>Notes</label>
                <textarea className="eu-textarea" rows={3} value={form.note}
                  readOnly={!isOwner}
                  onChange={e=>isOwner&&set('note',e.target.value)}/>
              </div>

            </div>
          </div>

          {/* ══ RIGHT PANEL — Max Bet Sizes ══ */}
          <div className="eu-panel">
            <div className="eu-panel-hd">Max Bet Sizes</div>
            <div className="eu-rows">
              {Object.entries(BET_LABELS).map(([key,label])=>(
                <div className="eu-row" key={key}>
                  <label>{label}</label>
                  <div className="eu-bet-wrap">
                    <input className="eu-inp" type="number"
                      min={100} max={MAX_BET_LIMITS[key]}
                      value={form.maxBets[key]}
                      onChange={e=>setBet(key,e.target.value)}/>
                    <span className="eu-bet-hint">Min: 100 · Max: {MAX_BET_LIMITS[key].toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ── FOOTER — save visible to ALL, non-owner saves only password ── */}
        <div className="eu-footer">
          <button className="eu-save" onClick={save} disabled={saving}>
            {saving
              ? <><span className="eu-spin"/> Saving…</>
              : <><i className="bi bi-check-lg"/> {isOwner ? 'Save Changes' : 'Save Password'}</>
            }
          </button>
          <button className="eu-cancel" onClick={()=>navigate(-1)}>
            <i className="bi bi-x-lg"/> {isOwner ? 'Cancel' : 'Back'}
          </button>
        </div>

      </div>
    </AdminLayout>
  )
}
