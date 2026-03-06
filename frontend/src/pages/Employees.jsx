import { useEffect, useState } from 'react'
import { getEmployees, createEmployee, deleteEmployee } from '../lib/api'
import toast from 'react-hot-toast'
import { Plus, Trash2, Search, Users, X, Loader2, AlertTriangle, UserPlus, Mail } from 'lucide-react'
import { format } from 'date-fns'

const DEPARTMENTS = [
  'Engineering', 'Product', 'Design', 'Marketing',
  'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Success'
]

const DEPT_COLORS = {
  Engineering:        { color: '#2563eb', bg: '#eff6ff' },
  Product:            { color: '#7c3aed', bg: '#f5f3ff' },
  Design:             { color: '#db2777', bg: '#fdf2f8' },
  Marketing:          { color: '#d97706', bg: '#fffbeb' },
  Sales:              { color: '#059669', bg: '#ecfdf5' },
  HR:                 { color: '#0284c7', bg: '#f0f9ff' },
  Finance:            { color: '#0891b2', bg: '#ecfeff' },
  Operations:         { color: '#65a30d', bg: '#f7fee7' },
  Legal:              { color: '#9333ea', bg: '#faf5ff' },
  'Customer Success': { color: '#0d9488', bg: '#f0fdfa' },
}

function getInitials(name) {
  return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2)
}
function getDept(dept) {
  return DEPT_COLORS[dept] || { color: '#2563eb', bg: '#eff6ff' }
}

// ── Shared input style ─────────────────────────────────────────────────────────
const inputStyle = (hasError) => ({
  width: '100%', padding: '10px 14px', borderRadius: 10,
  border: `1.5px solid ${hasError ? '#fca5a5' : '#e2e8f0'}`,
  background: hasError ? '#fef2f2' : '#f8f9fc',
  fontSize: 14, fontWeight: 500, color: '#0f172a',
  outline: 'none', fontFamily: 'inherit',
})

// ── Add Modal ──────────────────────────────────────────────────────────────────
function AddModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ employee_id: '', full_name: '', email: '', department: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.employee_id.trim()) e.employee_id = 'Required'
    else if (!/^[A-Za-z0-9_-]+$/.test(form.employee_id.trim())) e.employee_id = 'Alphanumeric only'
    if (!form.full_name.trim()) e.full_name = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    if (!form.department) e.department = 'Required'
    return e
  }

  const submit = async () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const emp = await createEmployee({
        employee_id: form.employee_id.trim().toUpperCase(),
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        department: form.department,
      })
      toast.success(`${emp.full_name} added!`)
      onAdded(emp)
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

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', boxShadow: '0 24px 48px rgba(0,0,0,0.14)', width: '100%', maxWidth: 440, padding: 28 }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#eff6ff', border: '1.5px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <UserPlus size={18} color="#2563eb" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>Add New Employee</div>
            <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>Fill in the employee details</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: '#94a3b8' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { key: 'employee_id', label: 'Employee ID', placeholder: 'e.g. EMP001', type: 'text' },
            { key: 'full_name',   label: 'Full Name',   placeholder: 'e.g. Jane Smith', type: 'text' },
            { key: 'email',       label: 'Email',       placeholder: 'jane@company.com', type: 'email' },
          ].map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</label>
              <input type={type} placeholder={placeholder} value={form[key]} onChange={set(key)} onKeyDown={e => e.key === 'Enter' && submit()} style={inputStyle(errors[key])} />
              {errors[key] && <p style={{ fontSize: 11.5, color: '#dc2626', marginTop: 4, fontWeight: 500 }}>{errors[key]}</p>}
            </div>
          ))}

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 6 }}>Department</label>
            <select value={form.department} onChange={set('department')} style={{ ...inputStyle(errors.department), cursor: 'pointer' }}>
              <option value="">Select department...</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.department && <p style={{ fontSize: 11.5, color: '#dc2626', marginTop: 4, fontWeight: 500 }}>{errors.department}</p>}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
          <button onClick={submit} disabled={loading} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: '#2563eb', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Plus size={14} />}
            {loading ? 'Adding...' : 'Add Employee'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Delete Modal ───────────────────────────────────────────────────────────────
function DeleteModal({ employee, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)

  const confirm = async () => {
    setLoading(true)
    try {
      await deleteEmployee(employee.employee_id)
      toast.success(`${employee.full_name} removed`)
      onDeleted(employee.employee_id)
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', boxShadow: '0 24px 48px rgba(0,0,0,0.14)', width: '100%', maxWidth: 380, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#fef2f2', border: '1.5px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={18} color="#dc2626" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: '#0f172a' }}>Delete Employee</div>
            <div style={{ fontSize: 12.5, color: '#64748b' }}>This cannot be undone</div>
          </div>
        </div>
        <p style={{ fontSize: 13.5, color: '#334155', lineHeight: 1.6, padding: '12px 14px', background: '#f8f9fc', borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 20 }}>
          Delete <strong>{employee.full_name}</strong> ({employee.employee_id})? All attendance records will also be removed.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
          <button onClick={confirm} disabled={loading} style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: '#dc2626', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: loading ? 0.7 : 1 }}>
            {loading ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Trash2 size={14} />}
            {loading ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true); setError(null)
    getEmployees().then(setEmployees).catch(e => setError(e.message)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = employees.filter(e => {
    const q = search.toLowerCase()
    return e.full_name.toLowerCase().includes(q) || e.employee_id.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.department.toLowerCase().includes(q)
  })

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em' }}>Employees</h1>
          <p style={{ fontSize: 13.5, color: '#64748b', marginTop: 4 }}>Manage your organization's employee records</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 11, border: 'none', background: '#2563eb', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 2px 8px rgba(37,99,235,0.3)' }}>
          <Plus size={15} /> Add Employee
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 18, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={14} /> {error}
          <button onClick={load} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', fontWeight: 700, fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* Search + Count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
          <input placeholder="Search by name, ID, email, department..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: 36, paddingRight: 14, paddingTop: 9, paddingBottom: 9, borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 13.5, color: '#0f172a', outline: 'none', fontFamily: 'inherit' }} />
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#64748b', background: '#fff', border: '1px solid #e2e8f0', padding: '8px 14px', borderRadius: 9, whiteSpace: 'nowrap' }}>
          {filtered.length} {filtered.length === 1 ? 'employee' : 'employees'}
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
            <Users size={24} color="#94a3b8" />
          </div>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#475569' }}>{search ? 'No matching employees' : 'No employees yet'}</p>
          <p style={{ fontSize: 12.5, color: '#94a3b8' }}>{search ? 'Try a different search term' : 'Click "Add Employee" to get started'}</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
              <thead>
                <tr style={{ background: '#f8f9fc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Employee', 'Email', 'Department', 'Joined', ''].map((h, i) => (
                    <th key={i} style={{ padding: '11px 20px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#64748b', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp) => {
                  const ds = getDept(emp.department)
                  return (
                    <tr key={emp.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8faff'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>

                      <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: ds.bg, color: ds.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800 }}>
                            {getInitials(emp.full_name)}
                          </div>
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>{emp.full_name}</div>
                            <div style={{ fontSize: 11.5, color: '#94a3b8', fontFamily: 'monospace', marginTop: 1 }}>{emp.employee_id}</div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Mail size={12} color="#94a3b8" />
                          <span style={{ fontSize: 13, color: '#334155' }}>{emp.email}</span>
                        </div>
                      </td>

                      <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                        <span style={{ display: 'inline-block', fontSize: 11.5, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: ds.bg, color: ds.color }}>
                          {emp.department}
                        </span>
                      </td>

                      <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 500 }}>
                          {emp.created_at ? format(new Date(emp.created_at), 'MMM d, yyyy') : '—'}
                        </span>
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                        <button onClick={() => setDeleteTarget(emp)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: 8, color: '#cbd5e1', display: 'flex', alignItems: 'center', transition: 'all 0.15s' }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626' }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#cbd5e1' }}>
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAdd && <AddModal onClose={() => setShowAdd(false)} onAdded={emp => setEmployees(p => [emp, ...p])} />}
      {deleteTarget && <DeleteModal employee={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={id => setEmployees(p => p.filter(e => e.employee_id !== id))} />}
    </div>
  )
}
