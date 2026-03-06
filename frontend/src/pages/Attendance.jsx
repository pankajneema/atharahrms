import { useEffect, useState } from 'react'
import { getAttendance, getEmployees, markAttendance } from '../lib/api'
import toast from 'react-hot-toast'
import { CalendarCheck, Plus, Loader2, CheckCircle2, XCircle, Filter, X, Search, AlertTriangle } from 'lucide-react'
import { format, parseISO } from 'date-fns'

// ── Mark Modal ─────────────────────────────────────────────────────────────────
function MarkModal({ employees, onClose, onMarked }) {
  const [form, setForm] = useState({
    employee_id: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    status: 'Present',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.employee_id) e.employee_id = 'Please select an employee'
    if (!form.date) e.date = 'Date is required'
    return e
  }

  const submit = async () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const rec = await markAttendance(form)
      toast.success(`Attendance marked — ${rec.employee_name || form.employee_id}: ${rec.status}`)
      onMarked(rec)
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors(er => ({ ...er, [field]: undefined }))
  }

  const inputStyle = (hasErr) => ({
    width: '100%', padding: '10px 14px', borderRadius: 10,
    border: `1.5px solid ${hasErr ? '#fca5a5' : '#e2e8f0'}`,
    background: hasErr ? '#fef2f2' : '#f8f9fc',
    fontSize: 14, fontWeight: 500, color: '#0f172a',
    outline: 'none', fontFamily: 'inherit',
  })

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', boxShadow: '0 24px 48px rgba(0,0,0,0.14)', width: '100%', maxWidth: 420, padding: 28 }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#eff6ff', border: '1.5px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CalendarCheck size={18} color="#2563eb" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>Mark Attendance</div>
            <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>Existing record for same date will be updated</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: '#94a3b8' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Employee */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 6 }}>Employee</label>
            <select value={form.employee_id} onChange={set('employee_id')} style={{ ...inputStyle(errors.employee_id), cursor: 'pointer' }}>
              <option value="">Select employee...</option>
              {employees.map(e => (
                <option key={e.employee_id} value={e.employee_id}>{e.full_name} · {e.employee_id}</option>
              ))}
            </select>
            {errors.employee_id && <p style={{ fontSize: 11.5, color: '#dc2626', marginTop: 4, fontWeight: 500 }}>{errors.employee_id}</p>}
          </div>

          {/* Date */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 6 }}>Date</label>
            <input type="date" value={form.date} onChange={set('date')} max={format(new Date(), 'yyyy-MM-dd')} style={inputStyle(errors.date)} />
            {errors.date && <p style={{ fontSize: 11.5, color: '#dc2626', marginTop: 4, fontWeight: 500 }}>{errors.date}</p>}
          </div>

          {/* Status */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8 }}>Status</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {['Present', 'Absent'].map(s => {
                const active = form.status === s
                const isPresent = s === 'Present'
                const activeColor = isPresent ? '#059669' : '#dc2626'
                const activeBg = isPresent ? '#ecfdf5' : '#fef2f2'
                const activeBorder = isPresent ? '#a7f3d0' : '#fecaca'
                return (
                  <button key={s} type="button" onClick={() => setForm(f => ({ ...f, status: s }))} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, transition: 'all 0.15s', background: active ? activeBg : '#f8f9fc', border: `2px solid ${active ? activeBorder : '#e2e8f0'}`, color: active ? activeColor : '#94a3b8' }}>
                    {isPresent ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    {s}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
          <button onClick={submit} disabled={loading} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: '#2563eb', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Plus size={14} />}
            {loading ? 'Saving...' : 'Mark Attendance'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Attendance() {
  const [records, setRecords] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showMark, setShowMark] = useState(false)
  const [filterEmp, setFilterEmp] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true); setError(null)
    Promise.all([getAttendance(), getEmployees()])
      .then(([recs, emps]) => { setRecords(recs); setEmployees(emps) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleMarked = (rec) => {
    setRecords(prev => {
      const idx = prev.findIndex(r => r.employee_id === rec.employee_id && r.date === rec.date)
      if (idx >= 0) { const n = [...prev]; n[idx] = rec; return n }
      return [rec, ...prev]
    })
  }

  const filtered = records.filter(r => {
    if (filterEmp && r.employee_id !== filterEmp) return false
    if (filterDate && r.date !== filterDate) return false
    if (search) {
      const q = search.toLowerCase()
      return r.employee_id.toLowerCase().includes(q) || (r.employee_name || '').toLowerCase().includes(q) || r.date.includes(q)
    }
    return true
  })

  const presentCount = filtered.filter(r => r.status === 'Present').length
  const absentCount = filtered.filter(r => r.status === 'Absent').length
  const hasFilters = filterEmp || filterDate || search

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em' }}>Attendance</h1>
          <p style={{ fontSize: 13.5, color: '#64748b', marginTop: 4 }}>Track and manage daily employee attendance</p>
        </div>
        <button onClick={() => setShowMark(true)} disabled={employees.length === 0}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 11, border: 'none', background: employees.length === 0 ? '#93c5fd' : '#2563eb', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: employees.length === 0 ? 'not-allowed' : 'pointer', fontFamily: 'inherit', boxShadow: '0 2px 8px rgba(37,99,235,0.3)' }}>
          <Plus size={15} /> Mark Attendance
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 18, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={14} /> {error}
          <button onClick={load} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', fontWeight: 700, fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* Summary chips */}
      {!loading && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, padding: '5px 12px', borderRadius: 99, background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' }}>
            <CheckCircle2 size={12} /> {presentCount} Present
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, padding: '5px 12px', borderRadius: 99, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
            <XCircle size={12} /> {absentCount} Absent
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: '#64748b', background: '#fff', border: '1px solid #e2e8f0', padding: '5px 12px', borderRadius: 99 }}>
            {filtered.length} total records
          </span>
        </div>
      )}

      {/* Filters */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
          <Filter size={12} color="#64748b" />
          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Filters</span>
          {hasFilters && (
            <button onClick={() => { setFilterEmp(''); setFilterDate(''); setSearch('') }}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#2563eb', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <X size={11} /> Clear all
            </button>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={12} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
            <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 28, paddingRight: 10, paddingTop: 8, paddingBottom: 8, borderRadius: 9, border: '1.5px solid #e2e8f0', background: '#f8f9fc', fontSize: 12.5, color: '#0f172a', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <select value={filterEmp} onChange={e => setFilterEmp(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 9, border: '1.5px solid #e2e8f0', background: '#f8f9fc', fontSize: 12.5, color: filterEmp ? '#0f172a' : '#94a3b8', outline: 'none', fontFamily: 'inherit', cursor: 'pointer' }}>
            <option value="">All Employees</option>
            {employees.map(e => <option key={e.employee_id} value={e.employee_id}>{e.full_name} ({e.employee_id})</option>)}
          </select>
          <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 9, border: '1.5px solid #e2e8f0', background: '#f8f9fc', fontSize: 12.5, color: '#0f172a', outline: 'none', fontFamily: 'inherit' }} />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
          <div style={{ width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', gap: 10 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: '#f8f9fc', border: '1.5px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CalendarCheck size={24} color="#94a3b8" />
          </div>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#475569' }}>
            {records.length === 0 ? 'No attendance records yet' : 'No matching records'}
          </p>
          <p style={{ fontSize: 12.5, color: '#94a3b8', textAlign: 'center', maxWidth: 260 }}>
            {records.length === 0
              ? employees.length === 0 ? 'Add employees first, then mark attendance' : 'Click "Mark Attendance" to get started'
              : 'Try adjusting your filters'}
          </p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
              <thead>
                <tr style={{ background: '#f8f9fc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Employee', 'Date', 'Day', 'Status', 'Marked On'].map((h, i) => (
                    <th key={i} style={{ padding: '11px 20px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => {
                  let dayLabel = ''
                  let formattedDate = rec.date
                  try {
                    const d = parseISO(rec.date)
                    dayLabel = format(d, 'EEEE')
                    formattedDate = format(d, 'MMM d, yyyy')
                  } catch {}

                  const isPresent = rec.status === 'Present'

                  return (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>

                      <td style={{ padding: '13px 20px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>{rec.employee_name || rec.employee_id}</div>
                        <div style={{ fontSize: 11.5, color: '#94a3b8', fontFamily: 'monospace', marginTop: 1 }}>{rec.employee_id}</div>
                      </td>

                      <td style={{ padding: '13px 20px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{formattedDate}</span>
                      </td>

                      <td style={{ padding: '13px 20px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 500 }}>{dayLabel}</span>
                      </td>

                      <td style={{ padding: '13px 20px', whiteSpace: 'nowrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: isPresent ? '#ecfdf5' : '#fef2f2', color: isPresent ? '#059669' : '#dc2626', border: `1px solid ${isPresent ? '#a7f3d0' : '#fecaca'}` }}>
                          {isPresent ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                          {rec.status}
                        </span>
                      </td>

                      <td style={{ padding: '13px 20px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
                          {rec.created_at ? format(new Date(rec.created_at), 'MMM d, yyyy') : '—'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showMark && <MarkModal employees={employees} onClose={() => setShowMark(false)} onMarked={handleMarked} />}
    </div>
  )
}
