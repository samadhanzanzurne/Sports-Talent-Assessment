import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Activity, Users, Home, Menu, X } from 'lucide-react'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/athletes', label: 'Athletes', icon: Users },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(7,13,26,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, #22C55E, #16A34A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Activity size={18} color="white" />
          </div>
          <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.1rem', color: 'white' }}>
            Sport<span className="gradient-text">IQ</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', gap: '0.25rem' }} className="desktop-nav">
          {links.map(({ to, label, icon: Icon }) => {
            const active = pathname === to
            return (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.5rem 1rem', borderRadius: '0.6rem',
                textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
                color: active ? '#22C55E' : '#94a3b8',
                background: active ? 'rgba(34,211,238,0.1)' : 'transparent',
                transition: 'all 0.2s',
              }}>
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
          <Link to="/athletes/new" style={{
            padding: '0.5rem 1.25rem', borderRadius: '0.6rem',
            textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600,
            background: 'linear-gradient(135deg, #22C55E, #16A34A)',
            color: 'white', marginLeft: '0.5rem',
          }}>
            + New Athlete
          </Link>
        </div>

        {/* Mobile burger */}
        <button onClick={() => setOpen(!open)} style={{
          background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer',
          display: 'none',
        }} className="mobile-burger">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {links.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} style={{
              display: 'block', padding: '0.75rem 0',
              color: '#94a3b8', textDecoration: 'none', fontWeight: 500,
              borderBottom: '1px solid rgba(255,255,255,0.05)',
            }}>{label}</Link>
          ))}
          <Link to="/athletes/new" onClick={() => setOpen(false)} style={{
            display: 'block', marginTop: '1rem', textAlign: 'center',
            padding: '0.75rem', borderRadius: '0.6rem',
            background: 'linear-gradient(135deg, #22C55E, #16A34A)',
            color: 'white', textDecoration: 'none', fontWeight: 600,
          }}>+ New Athlete</Link>
        </motion.div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .desktop-nav { display: none !important; }
          .mobile-burger { display: flex !important; }
        }
      `}</style>
    </nav>
  )
}

