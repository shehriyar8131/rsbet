import { useState, useEffect, Fragment } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import AdminLayout from '../layout/AdminLayout'
import './Users.css'

const fmt = (n) => Number(n || 0).toLocaleString()

const ALL_TYPES = [
  { val:'sub-owner',     label:'Sub-Owner'     },
  { val:'super-company', label:'Super Company' },
  { val:'company',       label:'Company'       },
  { val:'super-admin',   label:'Super Admin'   },
  { val:'admin',         label:'Admin'         },
  { val:'super-partner', label:'Super Partner' },
  { val:'partner',       label:'Partner'       },
  { val:'sub-partner',   label:'Sub-Partner'   },
  { val:'super-master',  label:'Super Master'  },
  { val:'master',        label:'Master'        },
  { val:'agent',         label:'Agent'         },
  { val:'bettor',        label:'Bettor'        },
]

const REPORT_TYPES = [
  'Book Detail','Book Detail 2','Daily PL','Daily Report',
  'Final Sheet','Accounts','Commission Report',
]

/* ─────────────────────────────────────
   EDIT MODAL
───────────────────────────────────── */
function EditModal({ user, token, onClose, onSaved }) {
  const [form, setForm] = useState({
    username : user.username || '',
    type     : user.type     || 'bettor',
    credit   : user.credit   || 0,
    share    : user.share    || 0,
    status   : user.isActive ? 'active' : 'inactive',
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    setSaving(true)
    try {
      const res  = await fetch(`/api/users/${user._id}`, {
        method  : 'PUT',
        headers : { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
        credentials: 'include',
        body    : JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      toast.success('User updated')
      onSaved(data.user)
    } catch (err) {
      toast.error(err.message || 'Update failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="up-modal-ov" onClick={onClose}>
      <div className="up-modal-box" onClick={e => e.stopPropagation()}>
        <div className="up-modal-topbar" />
        <div className="up-modal-hd">
          <h3><i className="bi bi-pencil-square" /> Edit User</h3>
          <button onClick={onClose}><i className="bi bi-x-lg" /></button>
        </div>
        <div className="up-modal-form">
          <div className="up-mf-grp">
            <label>Username</label>
            <div className="up-mf-field">
              <i className="bi bi-person-fill" />
              <input value={form.username} onChange={e => set('username', e.target.value)} />
            </div>
          </div>
          <div className="up-mf-row">
            <div className="up-mf-grp">
              <label>Type</label>
              <div className="up-mf-field">
                <i className="bi bi-shield-fill" />
                <select value={form.type} onChange={e => set('type', e.target.value)}>
                  {ALL_TYPES.map(t => (
                    <option key={t.val} value={t.val}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="up-mf-grp">
              <label>Status</label>
              <div className="up-mf-field">
                <i className="bi bi-toggle-on" />
                <select value={form.status} onChange={e => set('status', e.target.value)}>
                  <option value="active">Active</option>
                  <option value="inactive">InActive</option>
                </select>
              </div>
            </div>
          </div>
          <div className="up-mf-row">
            <div className="up-mf-grp">
              <label>Credit</label>
              <div className="up-mf-field">
                <i className="bi bi-credit-card-fill" />
                <input type="number" value={form.credit} onChange={e => set('credit', e.target.value)} />
              </div>
            </div>
            <div className="up-mf-grp">
              <label>Share %</label>
              <div className="up-mf-field">
                <i className="bi bi-pie-chart-fill" />
                <input type="number" value={form.share} onChange={e => set('share', e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        <div className="up-modal-botbar" />
        <div className="up-modal-actions">
          <button className="up-modal-cancel" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="up-modal-save" onClick={save} disabled={saving}>
            {saving
              ? <><div className="up-modal-spin"/> Saving…</>
              : <><i className="bi bi-check-lg" /> Save Changes</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────
   DELETE MODAL
───────────────────────────────────── */
function DeleteModal({ user, token, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false)

  const confirm = async () => {
    setDeleting(true)
    try {
      const res  = await fetch(`/api/users/${user._id}`, {
        method     : 'DELETE',
        headers    : { Authorization:`Bearer ${token}` },
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      toast.success(`${user.username} deleted`)
      onDeleted(user._id)
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    } finally { setDeleting(false) }
  }

  return (
    <div className="up-modal-ov" onClick={onClose}>
      <div className="up-modal-box up-modal-box--sm" onClick={e => e.stopPropagation()}>
        <div className="up-modal-topbar up-modal-topbar--red" />
        <div className="up-modal-hd">
          <h3><i className="bi bi-trash3-fill" /> Delete User</h3>
          <button onClick={onClose}><i className="bi bi-x-lg" /></button>
        </div>
        <p className="up-del-msg">
          Are you sure you want to delete <strong>{user.username}</strong>?
          This cannot be undone.
        </p>
        <div className="up-modal-botbar" />
        <div className="up-modal-actions">
          <button className="up-modal-cancel" onClick={onClose} disabled={deleting}>Cancel</button>
          <button className="up-modal-save up-modal-save--red" onClick={confirm} disabled={deleting}>
            {deleting
              ? <><div className="up-modal-spin up-modal-spin--w"/> Deleting…</>
              : <><i className="bi bi-trash3-fill" /> Delete</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────
   MAIN PAGE
───────────────────────────────────── */
export default function Users() {
  const navigate = useNavigate()
  const token    = localStorage.getItem('adminToken')

  const [admin,        setAdmin]        = useState(null)
  const [users,        setUsers]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [balLoaded,    setBalLoaded]    = useState(false)
  const [srchInput,    setSrchInput]    = useState('')
  const [search,       setSearch]       = useState('')
  const [reportTab,    setReportTab]    = useState('Accounts')
  const [activeFilter, setActiveFilter] = useState('all')
  const [expandedRow,  setExpandedRow]  = useState(null) // _id of expanded row on mobile
  const [editUser,     setEditUser]     = useState(null)
  const [deleteUser,   setDeleteUser]   = useState(null)

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/me', {
        headers:{ Authorization:`Bearer ${token}` }, credentials:'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setAdmin(data.admin)
      fetchUsers()
    } catch { navigate('/User/Login') }
  }

  const fetchUsers = async () => {
    try {
      const res  = await fetch('/api/users', {
        headers:{ Authorization:`Bearer ${token}` }, credentials:'include',
      })
      const data = await res.json()
      if (res.ok) setUsers(data.users || [])
    } catch { toast.error('Failed to load users') }
    finally  { setLoading(false) }
  }

  /* field normaliser — API returns isActive, map to status */
  const norm = (u) => ({
    ...u,
    status   : u.isActive ? 'active' : 'inactive',
    balance  : u.cash   || 0,
    pl       : u.pl     || 0,
    share    : u.share  || 0,
    availBal : (u.cash || 0) - (u.exposure || 0),
  })

  const list = users.map(norm)

  const applySearch = () => setSearch(srchInput.trim())
  const handleKey   = e => { if (e.key === 'Enter') applySearch() }

  const filtered = list.filter(u => {
    const ms = u.username?.toLowerCase().includes(search.toLowerCase())
    const mf = activeFilter === 'active'   ? u.isActive === true
             : activeFilter === 'inactive' ? u.isActive === false : true
    return ms && mf
  })

  /* totals */
  const sumCredit = filtered.reduce((s,u) => s + Number(u.credit  ||0), 0)
  const sumBal    = filtered.reduce((s,u) => s + Number(u.balance ||0), 0)
  const sumPL     = filtered.reduce((s,u) => s + Number(u.pl      ||0), 0)
  const sumExp    = filtered.reduce((s,u) => s + Number(u.exposure||0), 0)
  const sumAvail  = filtered.reduce((s,u) => s + Number(u.availBal||0), 0)

  const creditRemaining = list.reduce((s,u) => s + Number(u.credit  ||0), 0)
  const totalCash       = list.reduce((s,u) => s + Number(u.balance ||0), 0)
  const plDownline      = list.reduce((s,u) => s + Number(u.pl      ||0), 0)

  /* handlers */
  const handleSaved = (updated) => {
    setUsers(prev => prev.map(u => u._id === updated._id ? updated : u))
    setEditUser(null)
  }
  const handleDeleted = (id) => {
    setUsers(prev => prev.filter(u => u._id !== id))
    setDeleteUser(null)
  }
  const handleToggleStatus = async (u) => {
    try {
      const res  = await fetch(`/api/users/${u._id}/toggle-status`, {
        method     : 'PUT',
        headers    : { Authorization:`Bearer ${token}` },
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setUsers(prev => prev.map(x =>
        x._id === u._id ? { ...x, isActive: data.isActive } : x
      ))
      toast.success(`${u.username} ${data.isActive ? 'activated' : 'deactivated'}`)
    } catch (err) { toast.error(err.message || 'Status update failed') }
  }

  const isOwner = admin?.type === 'owner' || admin?.role === 'owner'

  const toggleExpand = (id) => {
    // if all expanded, clicking one closes only that one by switching to individual mode
    if (expandedRow === '__all__') {
      setExpandedRow(null)
    } else {
      setExpandedRow(prev => prev === id ? null : id)
    }
  }

  /* when Load Balance clicked — expand all rows */
  const handleLoadBalance = () => {
    setBalLoaded(true)
    setExpandedRow('__all__')
  }

  return (
    <AdminLayout admin={admin}>
      <div className="up-page">

        {/* ── REPORT TYPE ── */}
        <div className="up-section">
          <div className="up-sec-hd"><i className="bi bi-funnel-fill" /><span>Report Type</span></div>
          <div className="up-rtabs">
            {REPORT_TYPES.map(t => (
              <button
                key={t}
                className={`up-rtab ${reportTab===t?'up-rtab--on':''}`}
                onClick={()=>setReportTab(t)}
              >{t}</button>
            ))}
          </div>
        </div>

        {/* ── SEARCH ── */}
        <div className="up-section">
          <div className="up-sec-hd"><i className="bi bi-funnel-fill" /><span>Search-Users</span></div>
          <div className="up-search-row">
            <input
              className="up-sinput" type="text" placeholder="Username"
              value={srchInput}
              onChange={e=>setSrchInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button className="up-sbtn" onClick={applySearch}>
              <i className="bi bi-search" /> Search
            </button>
          </div>
        </div>

        {/* ── CLIENTS LIST ── */}
        <div className="up-section up-section--clients">

          <div className="up-cl-title">
            <span className="up-cl-owner">{admin?.username || 'Admin'}</span>
            <span className="up-cl-sep"> - </span>
            <span className="up-cl-default">Clients List | Default</span>
          </div>

          {/* summary */}
          <div className="up-summary">
            <div className="up-sum-item">
              <span className="up-sum-lbl">Credit Remaining</span>
              <span className="up-sum-val">{fmt(creditRemaining)}</span>
            </div>
            <div className="up-sum-item">
              <span className="up-sum-lbl">Cash</span>
              <span className="up-sum-val">{fmt(totalCash)}</span>
            </div>
            <div className="up-sum-item">
              <span className="up-sum-lbl">P/L Downline</span>
              <span className="up-sum-val">{fmt(plDownline)}</span>
            </div>
            <div className="up-sum-item">
              <span className="up-sum-lbl">Users</span>
              <span className="up-sum-val">{list.length}</span>
            </div>
          </div>

          {/* action row */}
          <div className="up-actrow">
            <div className="up-actrow-left">
              <button className="up-btn-new" onClick={()=>navigate('/Create/User')}>New User</button>
              <button className="up-btn-ledger"><i className="bi bi-journal-text" /> Account Ledger</button>
            </div>
            <div className="up-actrow-right">
              <span className="up-legend up-legend--c" title="Cash / Credit">C</span>
              <span className="up-legend-txt">Cash / Credit</span>
              <span className="up-legend up-legend--e" title="Edit"><i className="bi bi-pencil-fill"/></span>
              <span className="up-legend-txt">Edit</span>
              <span className="up-legend up-legend--l" title="Ledger">L</span>
              <span className="up-legend-txt">Ledger</span>
              <span
                className={`up-legend up-legend--a ${activeFilter==='active'?'up-legend--active-on':''}`}
                onClick={()=>setActiveFilter(f=>f==='active'?'all':'active')} title="Active"
              >A</span>
              <span className="up-legend-txt">Active</span>
              <span
                className={`up-legend up-legend--d ${activeFilter==='inactive'?'up-legend--inactive-on':''}`}
                onClick={()=>setActiveFilter(f=>f==='inactive'?'all':'inactive')} title="InActive"
              >D</span>
              <span className="up-legend-txt">InActive</span>
            </div>
          </div>

          {/* table search */}
          <div className="up-tsearch-row">
            <span className="up-tsearch-lbl">Search:</span>
            <input
              className="up-tsearch-inp" type="text" value={srchInput}
              onChange={e=>{ setSrchInput(e.target.value); setSearch(e.target.value) }}
            />
          </div>

          {/* Load Balance / Totals bar */}
          <div className="up-loadbar">
            {balLoaded ? (
              <div className="up-totals-row">
                <div className="up-total-item">
                  <span className="up-total-lbl">Total Credit</span>
                  <span className="up-total-val">{fmt(sumCredit)}</span>
                </div>
                <div className="up-total-item">
                  <span className="up-total-lbl">Total Balance</span>
                  <span className="up-total-val">{fmt(sumBal)}</span>
                </div>
                <div className="up-total-item">
                  <span className="up-total-lbl">Total P/L</span>
                  <span className="up-total-val">{fmt(sumPL)}</span>
                </div>
                <div className="up-total-item">
                  <span className="up-total-lbl">Total Exposure</span>
                  <span className="up-total-val">{fmt(sumExp)}</span>
                </div>
                <div className="up-total-item">
                  <span className="up-total-lbl">Avail Balance</span>
                  <span className="up-total-val">{fmt(sumAvail)}</span>
                </div>
              </div>
            ) : (
              <button className="up-loadbal-btn" onClick={handleLoadBalance}>
                Load Balance
              </button>
            )}
          </div>

          {/* TABLE */}
          {loading ? (
            <div className="up-loading"><div className="up-spinner"/><span>Loading users…</span></div>
          ) : (
            <div className="up-twrap">
              <table className="up-table">
                <thead>
                  <tr>
                    {/* always visible */}
                    <th>Username</th>
                    <th className="up-th-type">Type</th>
                    {/* desktop only */}
                    <th className="up-th-desk">Credit</th>
                    <th className="up-th-desk">Balance</th>
                    <th className="up-th-desk">Client (P/L)</th>
                    <th className="up-th-desk">Share</th>
                    <th className="up-th-desk">Exposure</th>
                    <th className="up-th-desk">Available Balance</th>
                    <th className="up-th-desk-opts">Options</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="up-empty-td">
                        <div className="up-empty">
                          <i className="bi bi-people"/>
                          <p>No users found</p>
                        </div>
                      </td>
                    </tr>
                  ) : filtered.map(u => (
                    <Fragment key={u._id}>
                      <tr className={`up-tr ${(expandedRow===u._id || expandedRow==='__all__')?'up-tr--exp':''}`}>

                        {/* Username — with expand ⓘ button (always visible, triggers detail box) */}
                        <td className="up-td-user">
                          {u.type !== 'bettor' ? (
                            <Link
                              className="up-uname up-uname--link"
                              to={`/Admin/Users/View/${u._id}`}
                            >
                              {u.username}
                            </Link>
                          ) : (
                            <span className="up-uname up-uname--bettor">{u.username}</span>
                          )}
                          <button
                            className="up-info-btn"
                            title="Details"
                            onClick={e => { e.stopPropagation(); toggleExpand(u._id) }}
                          >
                            <i className={`bi ${(expandedRow===u._id || expandedRow==='__all__') ? 'bi-chevron-up' : 'bi-info-circle-fill'}`}/>
                          </button>
                        </td>

                        <td className="up-td-type up-th-type">
                          <span className={`up-type-badge ${u.type === 'bettor' ? 'up-type-badge--bettor' : 'up-type-badge--admin'}`}>
                            {u.type}
                          </span>
                        </td>

                        {/* desktop-only cells */}
                        <td className="up-td-num up-th-desk">{balLoaded ? fmt(u.credit)   : '-'}</td>
                        <td className="up-td-num up-th-desk">{balLoaded ? fmt(u.balance)  : '-'}</td>
                        <td className="up-td-num up-th-desk">{balLoaded ? fmt(u.pl)       : '-'}</td>
                        <td className="up-td-num up-th-desk">{balLoaded ? fmt(u.share)    : '-'}</td>
                        <td className="up-td-num up-th-desk">{balLoaded ? fmt(u.exposure) : '-'}</td>
                        <td className="up-td-num up-th-desk">{balLoaded ? fmt(u.availBal) : '-'}</td>

                        {/* Options — desktop only */}
                        <td className="up-th-desk-opts">
                          <div className="up-opts">
                            <button className="up-opt up-opt--c" title="Cash / Credit">C</button>
                            {isOwner && (
                              <button
                                className="up-opt up-opt--e" title="Edit"
                                onClick={e=>{ e.stopPropagation(); navigate(`/Admin/Users/Edit/${u._id}`) }}
                              ><i className="bi bi-pencil-fill"/></button>
                            )}
                            <button className="up-opt up-opt--l" title="Ledger">L</button>
                            <button
                              className={`up-opt ${u.isActive?'up-opt--a':'up-opt--d'}`}
                              title={u.isActive?'Active':'InActive'}
                              onClick={e=>{ e.stopPropagation(); handleToggleStatus(u) }}
                            >{u.isActive?'A':'D'}</button>
                            {isOwner && (
                              <button className="up-opt up-opt--s" title="Settlement">S</button>
                            )}
                            {isOwner && (
                              <button
                                className="up-opt up-opt--del" title="Delete"
                                onClick={e=>{ e.stopPropagation(); setDeleteUser(u) }}
                              ><i className="bi bi-trash3-fill"/></button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* ── EXPAND BOX — shows on ⓘ click OR after Load Balance ── */}
                      {(expandedRow === u._id || expandedRow === '__all__') && (
                        <tr className="up-tr-expand">
                          <td colSpan={9}>
                            <div className="up-expand-box">
                              <ul className="up-exp-list">
                                <li><span>Balance</span><span>{fmt(u.balance)}</span></li>
                                <li><span>Credit</span><span>{fmt(u.credit)}</span></li>
                                <li><span>Client (P/L)</span><span>{fmt(u.pl)}</span></li>
                                <li><span>Share</span><span>{fmt(u.share)}</span></li>
                                <li><span>Exposure</span><span>{fmt(u.exposure)}</span></li>
                                <li><span>Available Balance</span><span>{fmt(u.availBal)}</span></li>
                                <li className="up-exp-opts-li">
                                  <span>Options</span>
                                  <div className="up-opts">
                                    <button className="up-opt up-opt--c" title="Cash / Credit">C</button>
                                    {isOwner && (
                                      <button
                                        className="up-opt up-opt--e" title="Edit"
                                        onClick={()=>navigate(`/Admin/Users/Edit/${u._id}`)}
                                      ><i className="bi bi-pencil-fill"/></button>
                                    )}
                                    <button className="up-opt up-opt--l" title="Ledger">L</button>
                                    <button
                                      className={`up-opt ${u.isActive?'up-opt--a':'up-opt--d'}`}
                                      onClick={()=>handleToggleStatus(u)}
                                    >{u.isActive?'A':'D'}</button>
                                    {isOwner && (
                                      <button className="up-opt up-opt--s" title="Settlement">S</button>
                                    )}
                                    {isOwner && (
                                      <button
                                        className="up-opt up-opt--del" title="Delete"
                                        onClick={()=>setDeleteUser(u)}
                                      ><i className="bi bi-trash3-fill"/></button>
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

      {/* Modals */}
      {editUser && (
        <EditModal
          user={editUser} token={token}
          onClose={()=>setEditUser(null)}
          onSaved={handleSaved}
        />
      )}
      {deleteUser && (
        <DeleteModal
          user={deleteUser} token={token}
          onClose={()=>setDeleteUser(null)}
          onDeleted={handleDeleted}
        />
      )}
    </AdminLayout>
  )
}
