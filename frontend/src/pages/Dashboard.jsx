import { useEffect, useState } from 'react'
import { getDashboardStats, getAttendanceSummary } from '../lib/api'
import { Users, CalendarCheck, UserCheck, UserX, Building2, Trophy, TrendingUp, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, bg, border, loading, delay }) {
  return (
    <div className={`stat-card stagger-${delay}`}>
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 11,
          background: bg, border: `1.5px solid ${border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon size={19} color={color} />
        </div>
        <div style={{
          fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em',
          color: color, background: bg, border: `1px solid ${border}`,
          borderRadius: 99, padding: '3px 10px', textTransform: 'uppercase'
        }}>
          Live
        </div>
      </div>

      {/* Value */}
      {loading ? (
        <div style={{ height: 36, width: 60, borderRadius: 8, background: 'var(--bg-muted)', marginBottom: 6 }} />
      ) : (
        <div style={{ fontSize: 34, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 6 }}>
          {value ?? '—'}
        </div>
      )}

      <div style={{ fontSize: 13, color: 'var(--text-3)', fontWeight: 500 }}>{label}</div>
    </div>
  )
}

// ── Dept Bar ──────────────────────────────────────────────────────────────────
const DEPT_COLORS = [
  { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  { color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
  { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
]

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [summary, setSummary] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = () => {
    setLoading(true)
    setError(null)
    Promise.all([getDashboardStats(), getAttendanceSummary()])
      .then(([s, sum]) => { setStats(s); setSummary(sum) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const today = format(new Date(), 'EEEE, MMMM d, yyyy')

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: 'var(--success)', display: 'inline-block',
              boxShadow: '0 0 0 3px rgba(5,150,105,0.2)'
            }} />
            <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>{today}</span>
          </div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back — here's your organization overview</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="btn btn-ghost"
          style={{ marginTop: 4 }}
        >
          <RefreshCw size={13} style={{ animation: loading ? 'spin 0.7s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          padding: '14px 18px', borderRadius: 10, marginBottom: 24,
          background: 'var(--danger-soft)', border: '1px solid var(--danger-border)',
          color: 'var(--danger)', fontSize: 13, fontWeight: 500
        }}>
          ⚠️ {error} — <button onClick={load} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 700 }}>Retry</button>
        </div>
      )}

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard icon={Users} label="Total Employees" value={stats?.total_employees} color="#2563eb" bg="#eff6ff" border="#bfdbfe" loading={loading} delay={1} />
        <StatCard icon={UserCheck} label="Present Today" value={stats?.present_today} color="#059669" bg="#ecfdf5" border="#a7f3d0" loading={loading} delay={2} />
        <StatCard icon={UserX} label="Absent Today" value={stats?.absent_today} color="#dc2626" bg="#fef2f2" border="#fecaca" loading={loading} delay={3} />
        <StatCard icon={CalendarCheck} label="Total Records" value={stats?.total_attendance_records} color="#7c3aed" bg="#f5f3ff" border="#ddd6fe" loading={loading} delay={4} />
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* Department Breakdown */}
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={14} color="#2563eb" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text)' }}>Departments</span>
            <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text-4)', fontWeight: 500 }}>
              {stats?.departments?.length || 0} total
            </span>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[80, 60, 45, 35].map(w => (
                <div key={w} style={{ height: 36, borderRadius: 8, background: 'var(--bg-muted)', width: `${w}%` }} />
              ))}
            </div>
          ) : !stats?.departments?.length ? (
            <div className="empty" style={{ padding: '28px 0' }}>
              <p style={{ fontSize: 13, color: 'var(--text-4)' }}>No departments yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {stats.departments.map((d, i) => {
                const pct = Math.round((d.count / stats.total_employees) * 100)
                const c = DEPT_COLORS[i % DEPT_COLORS.length]
                return (
                  <div key={d.department}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>{d.department}</span>
                      <span style={{
                        fontSize: 11, fontWeight: 700,
                        color: c.color, background: c.bg,
                        border: `1px solid ${c.border}`,
                        padding: '2px 8px', borderRadius: 99
                      }}>
                        {d.count} {d.count === 1 ? 'person' : 'people'}
                      </span>
                    </div>
                    <div style={{ height: 6, borderRadius: 99, background: 'var(--bg-muted)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 99,
                        background: c.color, width: `${pct}%`,
                        transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)'
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Attendance Leaders */}
        <div className="card" style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#fffbeb', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={14} color="#d97706" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text)' }}>Attendance Leaders</span>
            <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text-4)', fontWeight: 500 }}>
              <TrendingUp size={12} style={{ display: 'inline', marginRight: 3 }} />
              Top present
            </span>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[1,2,3,4].map(i => <div key={i} style={{ height: 44, borderRadius: 8, background: 'var(--bg-muted)' }} />)}
            </div>
          ) : !summary.length ? (
            <div className="empty" style={{ padding: '28px 0' }}>
              <p style={{ fontSize: 13, color: 'var(--text-4)' }}>No attendance records yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {summary.slice(0, 5).map((s, i) => (
                <div key={s.employee_id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 9,
                  background: i === 0 ? '#fffbeb' : 'var(--bg-muted)',
                  border: `1px solid ${i === 0 ? '#fde68a' : 'var(--border)'}`,
                }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: 7, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 800,
                    background: i === 0 ? '#fef3c7' : 'var(--bg-card)',
                    color: i === 0 ? '#d97706' : 'var(--text-4)',
                    border: `1px solid ${i === 0 ? '#fde68a' : 'var(--border)'}`,
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.employee_name || s.employee_id}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-4)', fontFamily: 'Fira Code, monospace' }}>
                      {s.employee_id}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 12, fontWeight: 800,
                    color: 'var(--success)',
                    background: 'var(--success-soft)',
                    border: '1px solid var(--success-border)',
                    borderRadius: 99, padding: '3px 10px'
                  }}>
                    {s.present_days}d
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
