import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './CreateUser.css'

/* ── hierarchy ── */
const TYPE_LABELS = {
  'owner':'Owner','sub-owner':'Sub-Owner','super-company':'Super Company',
  'company':'Company','super-admin':'Super Admin','admin':'Admin',
  'super-partner':'Super Partner','partner':'Partner','sub-partner':'Sub-Partner',
  'super-master':'Super Master','master':'Master','agent':'Agent','bettor':'Bettor',
}
const ALLOWED_CHILDREN = {
  'owner'        :['sub-owner','bettor'],
  'sub-owner'    :['super-company','bettor'],
  'super-company':['company','bettor'],
  'company'      :['super-admin','bettor'],
  'super-admin'  :['admin','bettor'],
  'admin'        :['super-partner','bettor'],
  'super-partner':['partner','bettor'],
  'partner'      :['sub-partner','bettor'],
  'sub-partner'  :['super-master','bettor'],
  'super-master' :['master','bettor'],
  'master'       :['agent','bettor'],
  'agent'        :['bettor'],
  'bettor'       :[],
}

const genPass = () => {
  const c = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$'
  return Array.from({length:10},()=>c[Math.floor(Math.random()*c.length)]).join('')
}
const cap = s => s ? s.charAt(0).toUpperCase()+s.slice(1) : ''

export default function CreateUser() {
  const navigate = useNavigate()
  const [admin,    setAdmin]    = useState(null)
  const [busy,     setBusy]     = useState(false)
  const [copied,   setCopied]   = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [currencies, setCurrencies] = useState([])
  const [form, setForm] = useState({
    username:'', password:'',
    type:'',
    isActive:false,
    bettingAllowed:false,
    share:'',
    currency:'',
    phone:'', reference:'', note:'',
  })
  const token = localStorage.getItem('adminToken')
  const set   = (k,v) => setForm(f=>({...f,[k]:v}))

  const creatorType  = admin?.type || 'owner'
  const creatorShare = admin?.type === 'owner' || !admin?.type
    ? 100
    : Number(admin?.share ?? 0)
  /* currency: inherit from creator — non-owner cannot change */
  const creatorCurrency = admin?.currency || ''
  const allowedTypes = (ALLOWED_CHILDREN[creatorType]||[]).map(v=>({val:v,label:TYPE_LABELS[v]||v}))
  const isAdminType  = form.type !== '' && form.type !== 'bettor'
  const isOwner      = admin?.type === 'owner' || admin?.role === 'owner'

  useEffect(()=>{
    if(!token){navigate('/User/Login');return}
    fetch('/api/auth/me',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      .then(r=>r.json()).then(d=>{
        if(d.success) setAdmin(d.admin)
        else navigate('/User/Login')
      }).catch(()=>navigate('/User/Login'))
    /* fetch active currencies */
    fetch('/api/currencies',{headers:{Authorization:`Bearer ${token}`},credentials:'include'})
      .then(r=>r.json()).then(d=>{
        if(d.success) setCurrencies((d.currencies||[]).filter(c=>c.isActive))
      }).catch(()=>{})
  },[])

  const handleGenerate = () => { set('password',genPass()); setShowPass(true) }

  const handleCopy = () => {
    if(!form.username||!form.password){toast.error('Enter username and password first');return}
    const text = `RsBetExch Login\nURL: ${window.location.origin}\nUsername: ${form.username}\nPassword: ${form.password}`
    navigator.clipboard.writeText(text)
      .then(()=>{setCopied(true);toast.success('Credentials copied!');setTimeout(()=>setCopied(false),2000)})
      .catch(()=>toast.error('Copy failed'))
  }

  const submit = async e => {
    e.preventDefault()
    if(!form.username.trim())          {toast.error('Username required');return}
    if(form.password.length<6)         {toast.error('Min 6 characters');return}
    if(!form.type)                     {toast.error('Please select a type');return}
    if(isAdminType && form.share==='') {toast.error('Downline share required');return}
    if(isAdminType && Number(form.share)>creatorShare)
      {toast.error(`Max share is ${creatorShare}%`);return}
    /* currency: owner must select, non-owner inherits from creator */
    const finalCurrency = isOwner ? form.currency : creatorCurrency
    if(!finalCurrency){toast.error('Please add a currency first from Add Currency page');return}
    setBusy(true)
    try{
      const payload={...form, share:isAdminType?Number(form.share):0, currency:finalCurrency}
      const res=await fetch('/api/users',{
        method:'POST',
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
        credentials:'include',
        body:JSON.stringify(payload),
      })
      const data=await res.json()
      if(!res.ok) throw new Error(data.message||'Failed')
      toast.success(`"${data.user.username}" created!`)
      navigate('/Admin/Users')
    }catch(err){toast.error(err.message)}
    finally{setBusy(false)}
  }

  return (
    <AdminLayout admin={admin}>
      <div className="cu-page">

        {/* breadcrumb */}
        <div className="cu-subhd">
          <div className="cu-breadcrumb">
            <Link to="/Admin/Users" className="cu-bc-link">
              <i className="bi bi-people-fill"/> Users
            </Link>
            <i className="bi bi-chevron-right cu-bc-sep"/>
            <span>Create User</span>
          </div>
          <h2 className="cu-title">
            Create under <em>{cap(admin?.username)}</em>
            {admin?.type && <span className="cu-creator-type"> ({TYPE_LABELS[admin.type]})</span>}
          </h2>
        </div>

        <div className="cu-card">
          <form onSubmit={submit} autoComplete="off" className="cu-form">

            {/* USERNAME */}
            <div className="cu-row-item">
              <label className="cu-lbl">Username</label>
              <div className="cu-field-wrap">
                <div className="cu-field">
                  <input type="text" placeholder="Enter username"
                    value={form.username} onChange={e=>set('username',e.target.value)} required/>
                </div>
              </div>
            </div>

            {/* PASSWORD */}
            <div className="cu-row-item">
              <label className="cu-lbl">Password</label>
              <div className="cu-field-wrap cu-field-wrap--pass">
                <div className="cu-field">
                  <input type={showPass?'text':'password'} placeholder="Enter password"
                    value={form.password} onChange={e=>set('password',e.target.value)} required/>
                  <button type="button" className="cu-eye" onClick={()=>setShowPass(p=>!p)} tabIndex={-1}>
                    <i className={`bi ${showPass?'bi-eye-slash-fill':'bi-eye-fill'}`}/>
                  </button>
                </div>
                <button type="button" className="cu-pill-btn" onClick={handleGenerate}>
                  <i className="bi bi-magic"/> Generate
                </button>
                <button type="button" className={`cu-pill-btn ${copied?'cu-pill-btn--copied':''}`} onClick={handleCopy}>
                  <i className={`bi ${copied?'bi-check-lg':'bi-clipboard'}`}/>
                  {copied?'Copied!':'Copy Credentials'}
                </button>
              </div>
            </div>

            {/* TYPE — screenshot style radio */}
            <div className="cu-row-item">
              <label className="cu-lbl">Type</label>
              <div className="cu-field-wrap">
                {allowedTypes.length===0
                  ? <p className="cu-no-types">Bettor cannot create sub-users.</p>
                  : <div className="cu-radio-group">
                      {allowedTypes.map(opt=>(
                        <label key={opt.val} className={`cu-radio ${form.type===opt.val?'cu-radio--on':''}`}>
                          <span className={`cu-radio-dot ${form.type===opt.val?'cu-radio-dot--on':''}`}/>
                          <input type="radio" name="type" value={opt.val}
                            checked={form.type===opt.val} onChange={()=>{set('type',opt.val);set('share','')}}/>
                          {opt.label}
                        </label>
                      ))}
                    </div>
                }
              </div>
            </div>

            {/* CURRENCY */}
            <div className="cu-row-item">
              <label className="cu-lbl">Currency</label>
              <div className="cu-field-wrap">
                {isOwner ? (
                  /* Owner — must select from dropdown */
                  currencies.length > 0 ? (
                    <div className="cu-field">
                      <i className="bi bi-currency-exchange"/>
                      <select className="cu-select" value={form.currency}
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
                    <div className="cu-no-currency">
                      <i className="bi bi-exclamation-triangle-fill"/>
                      No currencies added yet.{' '}
                      <a href="/Admin/Add/Currency" className="cu-link">Add Currency</a>
                      {' '}before creating users.
                    </div>
                  )
                ) : (
                  /* Non-owner — inherits from creator, view only */
                  <div className="cu-currency-inherited">
                    <span className="cu-currency-val">
                      {creatorCurrency || <span style={{color:'var(--txt-dim)'}}>Not set by owner</span>}
                    </span>
                    <span className="cu-currency-badge">Inherited · View Only</span>
                  </div>
                )}
              </div>
            </div>

            {/* DOWNLINE SHARE — only for non-bettor */}            {isAdminType && (
              <div className="cu-row-item">
                <label className="cu-lbl">Downline Share</label>
                <div className="cu-field-wrap">
                  <div className="cu-share-box">
                    <input
                      className="cu-share-input"
                      type="number"
                      min="0"
                      max={creatorShare}
                      step="1"
                      placeholder="0"
                      value={form.share}
                      onChange={e=>{
                        let v = e.target.value==='' ? '' : Math.min(Math.max(0,Number(e.target.value)),creatorShare)
                        set('share', v)
                      }}
                      required
                    />
                    <span className="cu-share-hint-line">
                      Max allowed downline share is 0 - {creatorShare}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* IS ACTIVE */}
            <div className="cu-row-item">
              <label className="cu-lbl">IsActive</label>
              <div className="cu-field-wrap">
                <label className="cu-check">
                  <input type="checkbox" checked={form.isActive}
                    onChange={e=>set('isActive',e.target.checked)}/>
                  <span className="cu-check-box"/>
                </label>
              </div>
            </div>

            {/* BETTING ALLOWED */}
            <div className="cu-row-item">
              <label className="cu-lbl">Betting Allowed</label>
              <div className="cu-field-wrap">
                <label className="cu-check">
                  <input type="checkbox" checked={form.bettingAllowed}
                    onChange={e=>set('bettingAllowed',e.target.checked)}/>
                  <span className="cu-check-box"/>
                </label>
              </div>
            </div>

            {/* PHONE */}
            <div className="cu-row-item">
              <label className="cu-lbl">Phone</label>
              <div className="cu-field-wrap">
                <div className="cu-field">
                  <input type="tel" placeholder="Phone (optional)"
                    value={form.phone} onChange={e=>set('phone',e.target.value)}/>
                </div>
              </div>
            </div>

            {/* REFERENCE */}
            <div className="cu-row-item">
              <label className="cu-lbl">Reference</label>
              <div className="cu-field-wrap">
                <div className="cu-field">
                  <input type="text" placeholder="Reference (optional)"
                    value={form.reference} onChange={e=>set('reference',e.target.value)}/>
                </div>
              </div>
            </div>

            {/* NOTES */}
            <div className="cu-row-item cu-row-item--top">
              <label className="cu-lbl">Notes</label>
              <div className="cu-field-wrap">
                <div className="cu-field cu-field--textarea">
                  <textarea placeholder="Notes (optional)..."
                    value={form.note} onChange={e=>set('note',e.target.value)} rows={4}/>
                </div>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="cu-row-item cu-row-item--actions">
              <label className="cu-lbl"/>
              <div className="cu-field-wrap cu-actions">
                <button type="submit" className="cu-submit" disabled={busy}>
                  <span className="cu-shine"/>
                  {busy?<><span className="cu-spin"/> Submitting…</>:<><i className="bi bi-check-lg"/> Submit</>}
                </button>
                <button type="button" className="cu-cancel" onClick={()=>navigate('/Admin/Users')}>
                  <i className="bi bi-x-lg"/> Cancel
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </AdminLayout>
  )
}
