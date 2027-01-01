import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../layout/AdminLayout'
import './Users.css'

const fmt = (n) => Number(n || 0).toLocaleString()

const MOCK_USERS = [
  { _id:'1',  username:'AdminAi',    type:'Admin',  credit:80000, balance:28118, pl:24383,  share:95, exposure:0, availBal:28118, status:'active'   },
  { _id:'2',  username:'Ali94',      type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'3',  username:'Asif92',     type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'4',  username:'Demouser',   type:'Bettor', credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'inactive' },
  { _id:'5',  username:'Khanzada',   type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'6',  username:'Ra.book95',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'7',  username:'Sounyar247', type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'8',  username:'Umrani',     type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'9',  username:'Adeel91',    type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'10', username:'Arshad',     type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'11', username:'Asad93a',    type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
  { _id:'12', username:'Bookdxb87',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'   },
]

const REPORT_TYPES = [
  'Book Detail','Book Detail 2','Daily PL','Daily Report','Final Sheet','Accounts','Commission Report',
]

/* ── Edit Modal ── */
function EditModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({
    username : user.username || '',
    type     : user.type     || 'Admin',
    credit   : user.credit   || 0,
    share    : user.share    || 0,
    status   : user.status   || 'active',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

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
                  <option>Admin</option>
                  <option>Bettor</option>
                  <option>Agent</option>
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
          <button className="up-modal-cancel" onClick={onClose}>Cancel</button>
          <button className="up-modal-save" onClick={() => onSave(form)}>
            <i className="bi bi-check-lg" /> Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Delete Confirm Modal ── */
function DeleteModal({ user, onClose, onConfirm }) {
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
          This action cannot be undone.
        </p>
        <div className="up-modal-botbar" />
        <div className="up-modal-actions">
          <button className="up-modal-cancel" onClick={onClose}>Cancel</button>
          <button className="up-modal-save up-modal-save--red" onClick={() => onConfirm(user._id)}>
            <i className="bi bi-trash3-fill" /> Delete
          </button>
        </div>
      </div>
    </div>
  )
}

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
  const [editUser,     setEditUser]     = useState(null)
  const [deleteUser,   setDeleteUser]   = useState(null)

  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/me', { headers:{ Authorization:`Bearer ${token}` }, credentials:'include' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setAdmin(data.admin)
      fetchUsers()
    } catch {
      setAdmin({ username:'Iqbakpkr', role:'Super Admin', balance:0, exposure:-1892 })
      setUsers(MOCK_USERS)
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const res  = await fetch('/api/users', { headers:{ Authorization:`Bearer ${token}` }, credentials:'include' })
      const data = await res.json()
      setUsers(res.ok ? (data.users || MOCK_USERS) : MOCK_USERS)
    } catch { setUsers(MOCK_USERS) }
    finally  { setLoading(false) }
  }

  const applySearch = () => setSearch(srchInput.trim())
  const handleKey   = e => { if (e.key === 'Enter') applySearch() }

  const filtered = users.filter(u => {
    const ms = u.username?.toLowerCase().includes(search.toLowerCase())
    const mf = activeFilter === 'active' ? u.status === 'active'
             : activeFilter === 'inactive' ? u.status !== 'active' : true
    return ms && mf
  })

  /* totals */
  const sumCredit = filtered.reduce((s,u) => s + Number(u.credit  ||0), 0)
  const sumBal    = filtered.reduce((s,u) => s + Number(u.balance ||0), 0)
  const sumPL     = filtered.reduce((s,u) => s + Number(u.pl      ||0), 0)
  const sumExp    = filtered.reduce((s,u) => s + Number(u.exposure||0), 0)
  const sumAvail  = filtered.reduce((s,u) => s + Number(u.availBal||0), 0)

  const creditRemaining = users.reduce((s,u) => s + Number(u.credit  ||0), 0)
  const totalCash       = users.reduce((s,u) => s + Number(u.balance ||0), 0)
  const plDownline      = users.reduce((s,u) => s + Number(u.pl      ||0), 0)

  /* handlers */
  const handleSaveEdit = (form) => {
    setUsers(prev => prev.map(u => u._id === editUser._id ? { ...u, ...form } : u))
    setEditUser(null)
  }
  const handleDelete = (id) => {
    setUsers(prev => prev.filter(u => u._id !== id))
    setDeleteUser(null)
  }
  const toggleStatus = (id) => {
    setUsers(prev => prev.map(u =>
      u._id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
    ))
  }

  return (
    <AdminLayout admin={admin}>
      <div className="up-page">

        {/* ── REPORT TYPE ── */}
        <div className="up-section">
          <div className="up-sec-hd"><i className="bi bi-funnel-fill" /><span>Report Type</span></div>
          <div className="up-rtabs">
            {REPORT_TYPES.map(t => (
              <button key={t} className={`up-rtab ${reportTab===t?'up-rtab--on':''}`} onClick={()=>setReportTab(t)}>{t}</button>
            ))}
          </div>
        </div>

        {/* ── SEARCH ── */}
        <div className="up-section">
          <div className="up-sec-hd"><i className="bi bi-funnel-fill" /><span>Search-Users</span></div>
          <div className="up-search-row">
            <input className="up-sinput" type="text" placeholder="Username"
              value={srchInput} onChange={e=>setSrchInput(e.target.value)} onKeyDown={handleKey} />
            <button className="up-sbtn" onClick={applySearch}><i className="bi bi-search" /> Search</button>
          </div>
        </div>

        {/* ── CLIENTS LIST ── */}
        <div className="up-section up-section--clients">

          <div className="up-cl-title">
            <span className="up-cl-owner">{admin?.username||'Iqbakpkr'}</span>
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
              <span className="up-sum-val">{users.length}</span>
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
              <span className={`up-legend up-legend--a ${activeFilter==='active'?'up-legend--active-on':''}`}
                onClick={()=>setActiveFilter(f=>f==='active'?'all':'active')} title="Active">A</span>
              <span className="up-legend-txt">Active</span>
              <span className={`up-legend up-legend--d ${activeFilter==='inactive'?'up-legend--inactive-on':''}`}
                onClick={()=>setActiveFilter(f=>f==='inactive'?'all':'inactive')} title="InActive">D</span>
              <span className="up-legend-txt">InActive</span>
            </div>
          </div>

          {/* table search */}
          <div className="up-tsearch-row">
            <span className="up-tsearch-lbl">Search:</span>
            <input className="up-tsearch-inp" type="text" value={srchInput}
              onChange={e=>{ setSrchInput(e.target.value); setSearch(e.target.value) }} />
          </div>

          {/* Load Balance / Total bar */}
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
              <button className="up-loadbal-btn" onClick={()=>setBalLoaded(true)}>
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
                    <th>Username</th>
                    <th>Type</th>
                    <th>Credit</th>
                    <th>Balance</th>
                    <th>Client (P/L)</th>
                    <th>Share</th>
                    <th>Exposure</th>
                    <th>Available Balance</th>
                    <th>Options</th>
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
                    <tr key={u._id} className="up-tr">
                      <td className="up-td-user">
                        <span className={`up-uname ${u.status!=='active'?'up-uname--inactive':''}`}>
                          {u.username}
                        </span>
                      </td>
                      <td className="up-td-type">{u.type}</td>
                      <td className="up-td-num">{balLoaded ? fmt(u.credit)   : '-'}</td>
                      <td className="up-td-num">{balLoaded ? fmt(u.balance)  : '-'}</td>
                      <td className="up-td-num">{balLoaded ? fmt(u.pl)       : '-'}</td>
                      <td className="up-td-num">{balLoaded ? fmt(u.share)    : '-'}</td>
                      <td className="up-td-num">{balLoaded ? fmt(u.exposure) : '-'}</td>
                      <td className="up-td-num">{balLoaded ? fmt(u.availBal) : '-'}</td>
                      <td>
                        <div className="up-opts">
                          <button className="up-opt up-opt--c" title="Cash / Credit">C</button>
                          <button className="up-opt up-opt--e" title="Edit" onClick={()=>setEditUser(u)}>
                            <i className="bi bi-pencil-fill"/>
                          </button>
                          <button className="up-opt up-opt--l" title="Ledger">L</button>
                          <button
                            className={`up-opt ${u.status==='active'?'up-opt--a':'up-opt--d'}`}
                            title={u.status==='active'?'Active — click to deactivate':'InActive — click to activate'}
                            onClick={()=>toggleStatus(u._id)}
                          >
                            {u.status==='active'?'A':'D'}
                          </button>
                          <button className="up-opt up-opt--s" title="Statement">S</button>
                          <button className="up-opt up-opt--del" title="Delete" onClick={()=>setDeleteUser(u)}>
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

      {/* ── Modals ── */}
      {editUser   && <EditModal   user={editUser}   onClose={()=>setEditUser(null)}   onSave={handleSaveEdit} />}
      {deleteUser && <DeleteModal user={deleteUser} onClose={()=>setDeleteUser(null)} onConfirm={handleDelete} />}

    </AdminLayout>
  )
}
