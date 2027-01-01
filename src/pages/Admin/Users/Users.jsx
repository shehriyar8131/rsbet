import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../layout/AdminLayout'
import './Users.css'

/* ── helpers ── */
const fmt = (n) => Number(n || 0).toLocaleString()

/* ── Mock data (replace with real API) ── */
const MOCK_USERS = [
  { _id:'1', username:'AdminAi',    role:'Admin',  type:'Admin',  credit:80000, balance:28118, pl:-24383, share:95, exposure:0, availBal:28118, status:'active'  },
  { _id:'2', username:'Ali94',      role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'3', username:'Asif92',     role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'4', username:'Demouser',   role:'Bettor', type:'Bettor', credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'inactive'},
  { _id:'5', username:'Khanzada',   role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'6', username:'Ra.book95',  role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'7', username:'Sounyar247', role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'8', username:'Umrani',     role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'9', username:'Adeel91',    role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'10',username:'Arshad',     role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'11',username:'Asad93a',    role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
  { _id:'12',username:'Bookdxb87',  role:'Admin',  type:'Admin',  credit:0,     balance:0,     pl:0,      share:0,  exposure:0, availBal:0,     status:'active'  },
]

/* ── Report type tabs ── */
const REPORT_TYPES = [
  'Book Detail','Book Detail 2','Daily PL','Daily Report','Final Sheet','Accounts','Commission Report'
]

export default function Users() {
  const navigate            = useNavigate()
  const token               = localStorage.getItem('adminToken')

  const [admin, setAdmin]   = useState(null)
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [balLoaded, setBalLoaded] = useState(false)
  const [search, setSearch] = useState('')
  const [srchInput, setSrchInput] = useState('')
  const [reportTab, setReportTab] = useState('Accounts')
  const [expandedRow, setExpandedRow] = useState(null)
  const [activeFilter, setActiveFilter] = useState('all') // all | active | inactive

  /* ── fetch ── */
  useEffect(() => {
    if (!token) { navigate('/User/Login'); return }
    fetchMe()
  }, [])

  const fetchMe = async () => {
    try {
      const res  = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setAdmin(data.admin)
      fetchUsers()
    } catch {
      /* dev fallback */
      setAdmin({ username: 'Iqbakpkr', role: 'Super Admin', balance: 0, exposure: -1892 })
      setUsers(MOCK_USERS)
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const res  = await fetch('/api/users', {
        headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
      })
      const data = await res.json()
      if (res.ok) setUsers(data.users || MOCK_USERS)
      else        setUsers(MOCK_USERS)
    } catch {
      setUsers(MOCK_USERS)
    } finally {
      setLoading(false)
    }
  }

  /* ── Load Balance click ── */
  const handleLoadBalance = () => {
    setBalLoaded(true)
  }

  /* ── search filter ── */
  const applySearch = () => setSearch(srchInput.trim())
  const handleKey   = (e) => { if (e.key === 'Enter') applySearch() }

  const filtered = users.filter(u => {
    const matchSearch = u.username?.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      activeFilter === 'all'      ? true :
      activeFilter === 'active'   ? u.status === 'active' :
      activeFilter === 'inactive' ? u.status !== 'active' : true
    return matchSearch && matchFilter
  })

  /* ── totals ── */
  const totalCredit = filtered.reduce((s,u) => s + Number(u.credit||0), 0)
  const totalBal    = filtered.reduce((s,u) => s + Number(u.balance||0), 0)
  const totalPL     = filtered.reduce((s,u) => s + Number(u.pl||0), 0)

  /* ── summary row values ── */
  const creditRemaining = users.reduce((s,u) => s + Number(u.credit||0), 0)
  const totalCash       = users.reduce((s,u) => s + Number(u.balance||0), 0)
  const plDownline      = users.reduce((s,u) => s + Number(u.pl||0), 0)

  return (
    <AdminLayout admin={admin}>
      <div className="up-page">

        {/* ════ REPORT TYPE ════ */}
        <div className="up-section">
          <div className="up-sec-hd">
            <i className="bi bi-funnel-fill" />
            <span>Report Type</span>
          </div>
          <div className="up-rtabs">
            {REPORT_TYPES.map(t => (
              <button
                key={t}
                className={`up-rtab ${reportTab === t ? 'up-rtab--on' : ''}`}
                onClick={() => setReportTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* ════ SEARCH USERS ════ */}
        <div className="up-section">
          <div className="up-sec-hd">
            <i className="bi bi-funnel-fill" />
            <span>Search-Users</span>
          </div>
          <div className="up-search-row">
            <input
              className="up-sinput"
              type="text"
              placeholder="Username"
              value={srchInput}
              onChange={e => setSrchInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button className="up-sbtn" onClick={applySearch}>
              <i className="bi bi-search" /> Search
            </button>
          </div>
        </div>

        {/* ════ CLIENT LIST ════ */}
        <div className="up-section up-section--clients">

          {/* section title */}
          <div className="up-cl-title">
            <span className="up-cl-owner">{admin?.username || 'Iqbakpkr'}</span>
            <span className="up-cl-sep"> - </span>
            <span>Clients List | Default</span>
          </div>

          {/* summary row */}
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

          {/* action buttons row */}
          <div className="up-actrow">
            <div className="up-actrow-left">
              <button className="up-btn-new" onClick={() => navigate('/Create/User')}>
                New User
              </button>
              <button className="up-btn-ledger">
                <i className="bi bi-journal-text" /> Account Ledger
              </button>
            </div>
            <div className="up-actrow-right">
              <span
                className="up-legend up-legend--c"
                onClick={() => {}}
                title="Cash / Credit"
              >C</span>
              <span className="up-legend-txt">Cash / Credit</span>

              <span
                className="up-legend up-legend--e"
                onClick={() => {}}
                title="Edit"
              ><i className="bi bi-pencil-fill" /></span>
              <span className="up-legend-txt">Edit</span>

              <span
                className="up-legend up-legend--l"
                onClick={() => {}}
                title="Ledger"
              >L</span>
              <span className="up-legend-txt">Ledger</span>

              <span
                className={`up-legend up-legend--a ${activeFilter === 'active' ? 'up-legend--active-on' : ''}`}
                onClick={() => setActiveFilter(f => f === 'active' ? 'all' : 'active')}
                title="Active"
              >A</span>
              <span className="up-legend-txt">Active</span>

              <span
                className={`up-legend up-legend--d ${activeFilter === 'inactive' ? 'up-legend--inactive-on' : ''}`}
                onClick={() => setActiveFilter(f => f === 'inactive' ? 'all' : 'inactive')}
                title="InActive"
              >D</span>
              <span className="up-legend-txt">InActive</span>
            </div>
          </div>

          {/* table search */}
          <div className="up-tsearch-row">
            <span className="up-tsearch-lbl">Search:</span>
            <input
              className="up-tsearch-inp"
              type="text"
              value={srchInput}
              onChange={e => { setSrchInput(e.target.value); setSearch(e.target.value) }}
            />
          </div>

          {/* Load Balance bar */}
          <div className="up-loadbar">
            <button
              className={`up-loadbal-btn ${balLoaded ? 'up-loadbal-btn--loaded' : ''}`}
              onClick={handleLoadBalance}
            >
              {balLoaded ? <><i className="bi bi-check-circle-fill" /> Balance Loaded</> : 'Load Balance'}
            </button>
          </div>

          {/* ── TABLE ── */}
          {loading ? (
            <div className="up-loading">
              <div className="up-spinner" />
              <span>Loading users…</span>
            </div>
          ) : (
            <div className="up-twrap">
              <table className="up-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Type</th>
                    <th>Credit</th>
                    {balLoaded && <>
                      <th>Balance</th>
                      <th>Client (P/L)</th>
                      <th>Share</th>
                      <th>Exposure</th>
                      <th>Available Balance</th>
                    </>}
                    <th>Options</th>
                  </tr>
                </thead>
                <tbody>

                  {/* ── totals row ── */}
                  {balLoaded && (
                    <tr className="up-tr-total">
                      <td><strong>Total</strong></td>
                      <td></td>
                      <td className="up-td-green"><strong>{fmt(totalCredit)}</strong></td>
                      <td className="up-td-green"><strong>{fmt(totalBal)}</strong></td>
                      <td className="up-td-green"><strong>{fmt(totalPL)}</strong></td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                    </tr>
                  )}

                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={balLoaded ? 9 : 4} className="up-empty-td">
                        <div className="up-empty">
                          <i className="bi bi-people" />
                          <p>No users found</p>
                        </div>
                      </td>
                    </tr>
                  ) : filtered.map(u => (
                    <>
                      <tr
                        key={u._id}
                        className={`up-tr ${expandedRow === u._id ? 'up-tr--expanded' : ''}`}
                        onClick={() => setExpandedRow(expandedRow === u._id ? null : u._id)}
                      >
                        <td className="up-td-user">
                          <span
                            className={`up-uname ${u.status !== 'active' ? 'up-uname--inactive' : ''}`}
                          >
                            {u.username}
                          </span>
                          <span className="up-info-btn" title="Info">
                            <i className="bi bi-info-circle-fill" />
                          </span>
                        </td>
                        <td className="up-td-type">{u.type || u.role}</td>
                        <td className="up-td-dash">{balLoaded ? fmt(u.credit) : '-'}</td>
                        {balLoaded && <>
                          <td className="up-td-dash">{fmt(u.balance)}</td>
                          <td className="up-td-dash">{fmt(u.pl)}</td>
                          <td className="up-td-dash">{fmt(u.share)}</td>
                          <td className="up-td-dash">{fmt(u.exposure)}</td>
                          <td className="up-td-dash">{fmt(u.availBal)}</td>
                        </>}
                        <td>
                          <div className="up-opts">
                            <button className="up-opt up-opt--c" title="Cash / Credit">C</button>
                            <button className="up-opt up-opt--e" title="Edit"><i className="bi bi-pencil-fill" /></button>
                            <button className="up-opt up-opt--l" title="Ledger">L</button>
                            <button
                              className={`up-opt ${u.status === 'active' ? 'up-opt--a' : 'up-opt--d'}`}
                              title={u.status === 'active' ? 'Active' : 'InActive'}
                            >
                              {u.status === 'active' ? 'A' : 'D'}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* ── expanded mobile detail row ── */}
                      {expandedRow === u._id && (
                        <tr key={`${u._id}-exp`} className="up-tr-detail">
                          <td colSpan={balLoaded ? 9 : 4}>
                            <div className="up-detail-box">
                              <div className="up-detail-item"><span>Balance</span><span>{fmt(u.balance)}</span></div>
                              <div className="up-detail-item"><span>Client (P/L)</span><span>{fmt(u.pl)}</span></div>
                              <div className="up-detail-item"><span>Share</span><span>{fmt(u.share)}</span></div>
                              <div className="up-detail-item"><span>Exposure</span><span>{fmt(u.exposure)}</span></div>
                              <div className="up-detail-item"><span>Available Balance</span><span>{fmt(u.availBal)}</span></div>
                              <div className="up-detail-opts">
                                <span>Options</span>
                                <div className="up-opts">
                                  <button className="up-opt up-opt--c" title="Cash / Credit">C</button>
                                  <button className="up-opt up-opt--e" title="Edit"><i className="bi bi-pencil-fill" /></button>
                                  <button className="up-opt up-opt--l" title="Ledger">L</button>
                                  <button
                                    className={`up-opt ${u.status === 'active' ? 'up-opt--a' : 'up-opt--d'}`}
                                    title={u.status === 'active' ? 'Active' : 'InActive'}
                                  >
                                    {u.status === 'active' ? 'A' : 'D'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>{/* end clients section */}
      </div>
    </AdminLayout>
  )
}
