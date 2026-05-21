import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserPlus, ChevronRight } from 'lucide-react'
import { createAthlete } from '../api/client'
import useAppStore from '../store/useAppStore'

const pageV = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } }

const SPORTS_LIST = ['Athletics', 'Football', 'Basketball', 'Swimming', 'Cricket', 'Tennis', 'Gymnastics', 'Volleyball', 'Hockey', 'Wrestling', 'Badminton', 'Boxing']

const inputStyle = {
  width: '100%', padding: '0.75rem 1rem',
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '0.6rem', color: 'white', fontSize: '0.95rem', outline: 'none',
  transition: 'border-color 0.2s',
}

const Field = ({ label, error, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.5rem' }}>{label}</label>
    {children}
    {error && <p style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '0.35rem' }}>{error}</p>}
  </div>
)

export default function NewAthlete() {
  const navigate = useNavigate()
  const { showToast } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', age: '', gender: 'M', sport: 'Athletics', school: '' })
  const [errors, setErrors] = useState({})

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.age || isNaN(form.age) || form.age < 5 || form.age > 80) e.age = 'Enter a valid age (5–80)'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    try {
      setLoading(true)
      const athlete = await createAthlete({ ...form, age: Number(form.age) })
      showToast(`${athlete.name} registered successfully!`, 'success')
      navigate('/athletes')
    } catch (err) {
      showToast(err?.response?.data?.detail || 'Registration failed', 'error')
    } finally { setLoading(false) }
  }

  return (
    <motion.div variants={pageV} initial="initial" animate="animate" exit="exit"
      style={{ maxWidth: 560, margin: '3rem auto', padding: '0 1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg, #22C55E, #16A34A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem',
        }}>
          <UserPlus size={26} color="white" />
        </div>
        <h1 style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 800, color: 'white' }}>Register Athlete</h1>
        <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Create a new athlete profile to begin AI fitness assessment</p>
      </div>

      <div className="glass-card" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <Field label="Full Name *" error={errors.name}>
            <input
              value={form.name} onChange={e => set('name', e.target.value)}
              placeholder="e.g. Arjun Sharma"
              style={{ ...inputStyle, borderColor: errors.name ? '#ef4444' : 'rgba(255,255,255,0.1)' }}
            />
          </Field>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Field label="Age *" error={errors.age}>
              <input
                type="number" value={form.age} onChange={e => set('age', e.target.value)}
                placeholder="e.g. 16" min={5} max={80}
                style={{ ...inputStyle, borderColor: errors.age ? '#ef4444' : 'rgba(255,255,255,0.1)' }}
              />
            </Field>
            <Field label="Gender">
              <select value={form.gender} onChange={e => set('gender', e.target.value)}
                style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="M" style={{ background: '#0d1628' }}>Male</option>
                <option value="F" style={{ background: '#0d1628' }}>Female</option>
                <option value="Other" style={{ background: '#0d1628' }}>Other</option>
              </select>
            </Field>
          </div>

          <Field label="Primary Sport">
            <select value={form.sport} onChange={e => set('sport', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
              {SPORTS_LIST.map(s => <option key={s} value={s} style={{ background: '#0d1628' }}>{s}</option>)}
            </select>
          </Field>

          <Field label="School / Institution">
            <input
              value={form.school} onChange={e => set('school', e.target.value)}
              placeholder="e.g. Delhi Public School"
              style={inputStyle}
            />
          </Field>

          <button type="submit" disabled={loading} className="btn-gradient"
            style={{ padding: '0.875rem', borderRadius: '0.75rem', fontSize: '1rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            {loading ? 'Registering...' : <>Register Athlete <ChevronRight size={18} /></>}
          </button>
        </form>
      </div>
    </motion.div>
  )
}

