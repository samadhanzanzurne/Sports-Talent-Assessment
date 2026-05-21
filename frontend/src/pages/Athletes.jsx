import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Search, Activity, Trash2, BarChart2, PlayCircle, Plus } from 'lucide-react'
import { getAthletes, deleteAthlete } from '../api/client'
import TierBadge from '../components/TierBadge'
import useAppStore from '../store/useAppStore'

const pageV = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } }

const SPORTS = ['All', 'Athletics', 'Football', 'Basketball', 'Swimming', 'Cricket', 'Tennis', 'Gymnastics']

export default function Athletes() {
  const [athletes, setAthletes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sport, setSport] = useState('All')
  const { showToast } = useAppStore()
  const navigate = useNavigate()

  const load = async () => {
    try {
      setLoading(true)
      const data = await getAthletes(sport === 'All' ? null : sport)
      setAthletes(data)
    } catch (e) { showToast('Failed to load athletes', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [sport])

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete ${name}?`)) return
    try {
      await deleteAthlete(id)
      showToast(`${name} deleted`, 'success')
      load()
    } catch { showToast('Delete failed', 'error') }
  }

  const filtered = athletes.filter(a =>
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.sport?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <motion.div variants={pageV} initial="initial" animate="animate" exit="exit" style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit', fontSize: '2rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Users size={28} color="#22C55E" /> Athletes
          </h1>
          <p style={{ color: '#64748b' }}>{athletes.length} registered athletes</p>
        </div>
        <Link to="/athletes/new" style={{ textDecoration: 'none' }}>
          <button className="btn-gradient" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
            <Plus size={18} /> New Athlete
          </button>
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name or sport..."
            style={{
              width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '0.6rem', color: 'white', fontSize: '0.9rem', outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {SPORTS.map(s => (
            <button key={s} onClick={() => setSport(s)} style={{
              padding: '0.5rem 1rem', borderRadius: '2rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
              background: sport === s ? 'linear-gradient(135deg, #22C55E, #16A34A)' : 'rgba(255,255,255,0.05)',
              border: sport === s ? 'none' : '1px solid rgba(255,255,255,0.1)',
              color: sport === s ? 'white' : '#94a3b8', transition: 'all 0.2s',
            }}>{s}</button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: '1rem' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
          <Users size={48} style={{ marginBottom: '1rem', opacity: 0.4 }} />
          <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>No athletes found</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Register your first athlete to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {filtered.map((a, i) => (
            <motion.div key={a.id} className="glass-card"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}
              style={{ padding: '1.5rem' }} whileHover={{ y: -2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.2rem', color: 'white'
                }}>
                  {a.name?.charAt(0).toUpperCase()}
                </div>
                {a.latestTier && <TierBadge tier={a.latestTier} size="sm" />}
              </div>

              <h3 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'white', marginBottom: '0.25rem' }}>{a.name}</h3>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                {a.sport} • Age {a.age} • {a.gender}
              </p>
              {a.school && <p style={{ color: '#475569', fontSize: '0.8rem', marginBottom: '1rem' }}>{a.school}</p>}

              {a.latestScore != null && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                    <span style={{ color: '#64748b' }}>Fitness Score</span>
                    <span style={{ color: '#22C55E', fontWeight: 700 }}>{a.latestScore}</span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${a.latestScore}%`, borderRadius: 2, background: 'linear-gradient(90deg, #22C55E, #16A34A)', transition: 'width 1s ease' }} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => navigate(`/assess/${a.id}`)} style={{
                  flex: 1, padding: '0.6rem', borderRadius: '0.6rem', fontSize: '0.8rem', fontWeight: 600,
                  background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.3)', color: '#22C55E',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                }}>
                  <PlayCircle size={15} /> Assess
                </button>
                <button onClick={() => navigate(`/dashboard/${a.id}`)} style={{
                  flex: 1, padding: '0.6rem', borderRadius: '0.6rem', fontSize: '0.8rem', fontWeight: 600,
                  background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)', color: '#c084fc',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                }}>
                  <BarChart2 size={15} /> Dashboard
                </button>
                <button onClick={() => handleDelete(a.id, a.name)} style={{
                  padding: '0.6rem', borderRadius: '0.6rem',
                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171',
                  cursor: 'pointer',
                }}>
                  <Trash2 size={15} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

