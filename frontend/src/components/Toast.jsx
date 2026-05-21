import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import useAppStore from '../store/useAppStore'

const icons = { success: CheckCircle, error: AlertCircle, info: Info }
const colors = {
  success: { bg: 'rgba(16,185,129,0.15)', border: '#10b981', color: '#6ee7b7' },
  error:   { bg: 'rgba(239,68,68,0.15)',  border: '#ef4444', color: '#fca5a5' },
  info:    { bg: 'rgba(34,211,238,0.15)', border: '#22C55E', color: '#67e8f9' },
}

export default function Toast() {
  const { toast, showToast } = useAppStore()

  if (!toast) return null
  const c = colors[toast.type] || colors.info
  const Icon = icons[toast.type] || Info

  return (
    <AnimatePresence>
      <motion.div
        key={toast.id}
        initial={{ opacity: 0, y: -30, x: '-50%' }}
        animate={{ opacity: 1, y: 0, x: '-50%' }}
        exit={{ opacity: 0, y: -20, x: '-50%' }}
        style={{
          position: 'fixed', top: '5rem', left: '50%',
          zIndex: 9999, display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.875rem 1.25rem', borderRadius: '0.75rem',
          background: c.bg, border: `1px solid ${c.border}`,
          backdropFilter: 'blur(12px)', color: c.color,
          fontSize: '0.875rem', fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          minWidth: 260, maxWidth: 420,
        }}
      >
        <Icon size={18} />
        <span style={{ flex: 1 }}>{toast.message}</span>
        <button onClick={() => useAppStore.setState({ toast: null })}
          style={{ background: 'none', border: 'none', color: c.color, cursor: 'pointer' }}>
          <X size={16} />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}

