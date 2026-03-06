import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import {
  LayoutDashboard, Users, CalendarCheck,
  Menu, X, Activity, ChevronRight, Shield
} from 'lucide-react'
import { useState } from 'react'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Attendance from './pages/Attendance'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
]

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(37,99,235,0.3)'
      }}>
        <Activity size={18} color="#fff" />
      </div>
      <div>
        <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: 'var(--text)', lineHeight: 1.2 }}>
          HRMS Lite
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-4)', fontWeight: 500 }}>Admin Portal</div>
      </div>
    </div>
  )
}

function SidebarContent({ onClose }) {
  const location = useLocation()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '20px 14px' }}>
      {/* Logo row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, padding: '0 4px' }}>
        <Logo />
        {onClose && (
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--text-3)', borderRadius: 6 }}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav section */}
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-4)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0 6px', marginBottom: 8 }}>
        Menu
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
        {NAV.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? location.pathname === to : location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={`nav-item ${active ? 'active' : ''}`}
            >
              <Icon size={16} />
              {label}
              {active && <ChevronRight size={13} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer badge */}
      <div style={{
        marginTop: 'auto',
        padding: '12px 10px',
        borderRadius: 10,
        background: 'var(--bg-muted)',
        border: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 8
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: 'var(--primary-soft)', border: '1px solid var(--primary-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Shield size={13} color="var(--primary)" />
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>Admin Mode</div>
          <div style={{ fontSize: 10.5, color: 'var(--text-4)' }}>Full access</div>
        </div>
      </div>
    </div>
  )
}

function Layout({ children }) {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* Desktop Sidebar */}
      <aside style={{
        width: 220, flexShrink: 0,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'none',
        overflowY: 'auto',
      }} className="lg-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }}>
          <div onClick={() => setOpen(false)} style={{
            position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(3px)'
          }} />
          <aside style={{
            position: 'relative', width: 220,
            background: 'var(--bg-card)',
            borderRight: '1px solid var(--border)',
            zIndex: 1, overflowY: 'auto'
          }}>
            <SidebarContent onClose={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Top bar (mobile) */}
        <header style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 20px',
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
        }} className="mobile-header">
          <button onClick={() => setOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
            <Menu size={20} />
          </button>
          <Logo />
          <div style={{ width: 20 }} />
        </header>

        <main style={{ flex: 1, overflowY: 'auto', padding: '28px 24px' }}>
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar { display: block !important; }
          .mobile-header { display: none !important; }
        }
      `}</style>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 13.5,
            fontWeight: 600,
            borderRadius: 10,
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow)',
            color: 'var(--text)',
            background: 'var(--bg-card)',
          },
          success: { iconTheme: { primary: 'var(--success)', secondary: '#fff' } },
          error: { iconTheme: { primary: 'var(--danger)', secondary: '#fff' } },
          duration: 3500,
        }}
      />
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/attendance" element={<Attendance />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
