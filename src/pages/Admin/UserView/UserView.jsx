import { useState, useEffect, Fragment } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './UserView.css'

const fmt = n => Number(n || 0).toLocaleString()
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : ''

const TYPE_LABELS = {
  'owner':'Owner','sub-owner':'Sub-Owner','super-company':'Super Company',
  'company':'Company','super-admin':'Super Admin','admin':'Admin',
  'super-partner':'Super Partner','partner':'Partner','sub-partner':'Sub-Partner',
  'super-master':'Super Master','master':'Master','agent':'Agent','bettor':'Bettor',
}

export default function UserView() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const token        = localStorage.getItem('adminToken')

  const [admin,      setAdmin]      = useState(null)
  const [user,       setUser]       = useState(null)
  const [downline,   setDownline]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [balLoaded,  setBalLoaded]  = useState(false)
  const [search,     setSearch]     = useState('')
  const [expandedRow,setExpandedRow]= useState(null)

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchAdmin()
  }, [id])

  const fetchAdmin = async () => {
    try {
      const res  = await fetch('/api/auth/me', {
        headers:{ Authorization:`Bearer ${token}` }, credentials:'include',
      })
      const data = await res.json()
      if (data.success) setAdmin(data.admin)
    } catch {}
    fetchUser()
  }

  const fetchUser = async () => {
    try {
      const res  = await fetch(`/api/users/${id}`, {
        headers:{ Authorization:`Bearer ${token}` }, credentials:'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setUser(data.user)
      fetchDownline()
    } catch (err) {
      toast.error(err.message || 'User not found')
      navigate('/Admin/Users')
    }
  }

  const fetchDownline = async () => {
    try {
      const res  = await fetch(`/api/users/${id}/downline`, {
        headers:{ Authorization:`Bearer ${token}` }, credentials:'include',
      })
      const data = await res.json()
      if (res.ok) setDownline(data.users || [])
    } catch {}
    finally { setLoading(false) }
  }

  /* normalise API fields */
  const norm = u => ({
    ...u,
    balance  : u.cash    || 0,
    pl       : u.pl      || 0,
    availBal : (u.cash || 0) - (u.exposure || 0),
  })

  const list = downline.map(norm)

  const filtered = list.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase())
  )

  const sumCredit = filtered.reduce((s,u)=>s+Number(u.credit  ||0),0)
  const sumBal    = filtered.reduce((s,u)=>s+Number(u.balance ||0),0)
  const sumPL     = filtered.reduce((s,u)=>s+Number(u.pl      ||0),0)
  const sumExp    = filtered.reduce((s,u)=>s+Number(u.exposure||0),0)
  const sumAvail  = filtered.reduce((s,u)=>s+Number(u.availBal||0),0)

  const toggleExpand = uid => setExpandedRow(p => p===uid ? null : uid)

  const handleLoadBalance = () => {
    setBalLoaded(true)
    setExpandedRow('__all__')
  }

  if (loading) return (
    <AdminLayout admin={admin}>
      <div className="uv-loading"><div className="uv-spinner"/><span>Loading…</span></div>
    </AdminLayout>
  )

  return (
    <AdminLayout admin={admin}>
      <div className="uv-page">

        {/* ── breadcrumb ── */}
        <div className="uv-breadcrumb">
          <Link to="/Admin/Users" className="uv-bc-link">
            <i className="bi bi-people-fill"/> Users
          </Link>
          <i className="bi bi-chevron-right uv-bc-sep"/>
          <span className="uv-bc-cur">{cap(user?.username)}</span>
        </div>

        {/* ── user info card ── */}
        <div className="uv-hero">
          <div className="uv-hero-av">
            <i className="bi bi-person-fill"/>
          </div>
          <div className="uv-hero-info">
            <h2 className="uv-hero-name">{cap(user?.username)}</h2>
            <span className={`uv-type-badge ${user?.type==='bettor'?'uv-type--bettor':'uv-type--admin'}`}>
              {TYPE_LABELS[user?.type] || user?.type}
            </span>
            <span className={`uv-status ${user?.isActive?'uv-status--on':'uv-status--off'}`}>
              <i className="bi bi-circle-fill"/> {user?.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="uv-hero-stats">
            <div className="uv-hstat">
              <span className="uv-hstat-lbl">Credit</span>
              <span className="uv-hstat-val">{fmt(user?.credit)}</span>
            </div>
            <div className="uv-hstat">
              <span className="uv-hstat-lbl">Balance</span>
              <span className="uv-hstat-val">{fmt(user?.cash)}</span>
            </div>
            <div className="uv-hstat">
              <span className="uv-hstat-lbl">Share</span>
              <span className="uv-hstat-val">{user?.share || 0}%</span>
            </div>
            <div className="uv-hstat">
              <span className="uv-hstat-lbl">Exposure</span>
              <span className="uv-hstat-val">{fmt(user?.exposure)}</span>
            </div>
            <div className="uv-hstat">
              <span className="uv-hstat-lbl">Downline</span>
              <span className="uv-hstat-val">{downline.length}</span>
            </div>
            <div className="uv-hstat">
              <span className="uv-hstat-lbl">Joined</span>
              <span className="uv-hstat-val">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-PK') : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* ── downline section ── */}
        <div className="uv-section">
          <div className="uv-sec-hd">
            <i className="bi bi-diagram-3-fill"/>
            <span>{cap(user?.username)} — Clients List | Default</span>
          </div>

          {/* summary */}
          <div className="uv-summary">
            <div className="uv-sum-item"><span className="uv-sum-lbl">Credit Remaining</span><span className="uv-sum-val">{fmt(filtered.reduce((s,u)=>s+Number(u.credit||0),0))}</span></div>
            <div className="uv-sum-item"><span className="uv-sum-lbl">Cash</span><span className="uv-sum-val">{fmt(filtered.reduce((s,u)=>s+Number(u.balance||0),0))}</span></div>
            <div className="uv-sum-item"><span className="uv-sum-lbl">P/L Downline</span><span className="uv-sum-val">{fmt(filtered.reduce((s,u)=>s+Number(u.pl||0),0))}</span></div>
            <div className="uv-sum-item"><span className="uv-sum-lbl">Users</span><span className="uv-sum-val">{downline.length}</span></div>
          </div>

          {/* action row */}
          <div className="uv-actrow">
            <button className="uv-btn-new" onClick={()=>navigate('/Create/User')}>
              New User
            </button>
            <div className="uv-search-wrap">
              <span className="uv-search-lbl">Search:</span>
              <input className="uv-search-inp" type="text" value={search}
                onChange={e=>setSearch(e.target.value)} placeholder="Username…"/>
            </div>
          </div>

          {/* load balance bar */}
          <div className="uv-loadbar">
            {balLoaded ? (
              <div className="uv-totals">
                <div className="uv-total-item"><span className="uv-total-lbl">Total Credit</span><span className="uv-total-val">{fmt(sumCredit)}</span></div>
                <div className="uv-total-item"><span className="uv-total-lbl">Total Balance</span><span className="uv-total-val">{fmt(sumBal)}</span></div>
                <div className="uv-total-item"><span className="uv-total-lbl">Total P/L</span><span className="uv-total-val">{fmt(sumPL)}</span></div>
                <div className="uv-total-item"><span className="uv-total-lbl">Exposure</span><span className="uv-total-val">{fmt(sumExp)}</span></div>
                <div className="uv-total-item"><span className="uv-total-lbl">Avail Balance</span><span className="uv-total-val">{fmt(sumAvail)}</span></div>
              </div>
            ) : (
              <button className="uv-loadbal-btn" onClick={handleLoadBalance}>Load Balance</button>
            )}
          </div>

          {/* table */}
          {filtered.length === 0 ? (
            <div className="uv-empty">
              <i className="bi bi-people"/>
              <p>No downline users</p>
            </div>
          ) : (
            <div className="uv-twrap">
              <table className="uv-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th className="uv-th-type">Type</th>
                    <th className="uv-th-desk">Credit</th>
                    <th className="uv-th-desk">Balance</th>
                    <th className="uv-th-desk">Client (P/L)</th>
                    <th className="uv-th-desk">Share</th>
                    <th className="uv-th-desk">Exposure</th>
                    <th className="uv-th-desk">Available Balance</th>
                    <th className="uv-th-desk-opts">Options</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <Fragment key={u._id}>
                      <tr className={`uv-tr ${expandedRow===u._id||expandedRow==='__all__'?'uv-tr--exp':''}`}>

                        {/* username — clickable if non-bettor */}
                        <td className="uv-td-user">
                          {u.type !== 'bettor' ? (
                            <Link
                              className="uv-uname uv-uname--link"
                              to={`/Admin/Users/View/${u._id}`}
                            >
                              {u.username}
                            </Link>
                          ) : (
                            <span className="uv-uname uv-uname--bettor">{u.username}</span>
                          )}
                          <button className="uv-info-btn" onClick={e=>{e.stopPropagation();toggleExpand(u._id)}}>
                            <i className={`bi ${expandedRow===u._id||expandedRow==='__all__'?'bi-chevron-up':'bi-info-circle-fill'}`}/>
                          </button>
                        </td>

                        <td className="uv-td-type uv-th-type">
                          <span className={`uv-type-badge ${u.type==='bettor'?'uv-type--bettor':'uv-type--admin'}`}>
                            {TYPE_LABELS[u.type]||u.type}
                          </span>
                        </td>

                        <td className="uv-td-num uv-th-desk">{balLoaded?fmt(u.credit):'-'}</td>
                        <td className="uv-td-num uv-th-desk">{balLoaded?fmt(u.balance):'-'}</td>
                        <td className="uv-td-num uv-th-desk">{balLoaded?fmt(u.pl):'-'}</td>
                        <td className="uv-td-num uv-th-desk">{balLoaded?fmt(u.share):'-'}</td>
                        <td className="uv-td-num uv-th-desk">{balLoaded?fmt(u.exposure):'-'}</td>
                        <td className="uv-td-num uv-th-desk">{balLoaded?fmt(u.availBal):'-'}</td>

                        <td className="uv-th-desk-opts">
                          <div className="uv-opts">
                            <button className="uv-opt uv-opt--c" title="Cash/Credit">C</button>
                            <button className="uv-opt uv-opt--e" title="Edit"><i className="bi bi-pencil-fill"/></button>
                            <button className="uv-opt uv-opt--l" title="Ledger">L</button>
                            <button className={`uv-opt ${u.isActive?'uv-opt--a':'uv-opt--d'}`}>
                              {u.isActive?'A':'D'}
                            </button>
                            <button className="uv-opt uv-opt--s" title="Statement">S</button>
                          </div>
                        </td>
                      </tr>

                      {/* mobile expand — only on ≤768px */}
                      {(expandedRow===u._id || expandedRow==='__all__') && (
                        <tr className="uv-tr-expand">
                          <td colSpan={9}>
                            <div className="uv-expand-box">
                              <ul className="uv-exp-list">
                                <li><span>Balance</span><span>{fmt(u.balance)}</span></li>
                                <li><span>Credit</span><span>{fmt(u.credit)}</span></li>
                                <li><span>Client (P/L)</span><span>{fmt(u.pl)}</span></li>
                                <li><span>Share</span><span>{u.share||0}%</span></li>
                                <li><span>Exposure</span><span>{fmt(u.exposure)}</span></li>
                                <li><span>Available Balance</span><span>{fmt(u.availBal)}</span></li>
                                <li className="uv-exp-opts-li">
                                  <span>Options</span>
                                  <div className="uv-opts">
                                    <button className="uv-opt uv-opt--c">C</button>
                                    <button className="uv-opt uv-opt--e"><i className="bi bi-pencil-fill"/></button>
                                    <button className="uv-opt uv-opt--l">L</button>
                                    <button className={`uv-opt ${u.isActive?'uv-opt--a':'uv-opt--d'}`}>{u.isActive?'A':'D'}</button>
                                    <button className="uv-opt uv-opt--s">S</button>
                                    {u.type!=='bettor' && (
                                      <button className="uv-opt uv-opt--view" title="View Downline"
                                        onClick={()=>navigate(`/Admin/Users/View/${u._id}`)}>
                                        <i className="bi bi-diagram-3-fill"/>
                                      </button>
                                    )}
                                  </div>
                                </li>
                              </ul>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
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
