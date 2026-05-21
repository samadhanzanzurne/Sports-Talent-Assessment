import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getAssessmentResult, getAthlete } from '../api/client'
import TierBadge from '../components/TierBadge'
import RadarChartComp from '../components/Charts/RadarChartComp'
import { Trophy, BarChart2, RefreshCw, ArrowLeft } from 'lucide-react'
import useAppStore from '../store/useAppStore'

const pageV = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } }

const METRIC_LABELS = {
  repCount: { label: 'Sit-Up Reps', unit: 'reps', max: 60, color: '#22C55E' },
  jumpHeight: { label: 'Jump Height', unit: 'cm', max: 85, color: '#16A34A' },
  sprintSpeed: { label: 'Sprint Speed', unit: 'm/s', max: 12, color: '#f59e0b' },
  agilityScore: { label: 'Agility Score', unit: '/100', max: 100, color: '#10b981' },
  flexibilityAngle: { label: 'Flexibility', unit: '°', max: 90, color: '#ef4444' },
}

function ScoreRing({ score }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const step = score / 60
    const interval = setInterval(() => {
      start += step
      if (start >= score) { setDisplay(Math.round(score)); clearInterval(interval) }
      else setDisplay(Math.round(start))
    }, 16)
    return () => clearInterval(interval)
  }, [score])

  const r = 54, c = 2 * Math.PI * r
  const filled = (score / 100) * c

  return (
    <div style={{ position: 'relative', width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="160" height="160" style={{ transform: 'rotate(-90deg)', position: 'absolute' }}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" />
        <motion.circle
          cx="80" cy="80" r={r} fill="none"
          stroke="url(#scoreGrad)" strokeWidth="10"
          strokeDasharray={c} strokeLinecap="round"
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - filled }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
        </defs>
      </svg>
      <div style={{ textAlign: 'center', zIndex: 1 }}>
        <div className="gradient-text" style={{ fontFamily: 'Outfit', fontSize: '2.75rem', fontWeight: 800, lineHeight: 1 }}>{display}</div>
        <div style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.2rem' }}>FITNESS SCORE</div>
      </div>
    </div>
  )
}

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useAppStore()
  const [result, setResult] = useState(null)
  const [athlete, setAthlete] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAssessmentResult(id)
      .then(r => {
        setResult(r)
        return getAthlete(r.athleteId)
      })
      .then(setAthlete)
      .catch(() => showToast('Could not load result', 'error'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem', color: '#64748b' }}>Analyzing results...</div>
  )
  if (!result) return null

  const metrics = result.metrics || {}
  const radarData = [
    { subject: 'Sit-Ups', A: (metrics.repCount || 0) / 60 * 100, fullMark: 100 },
    { subject: 'Jump', A: (metrics.jumpHeight || 0) / 85 * 100, fullMark: 100 },
    { subject: 'Sprint', A: (metrics.sprintSpeed || 0) / 12 * 100, fullMark: 100 },
    { subject: 'Agility', A: metrics.agilityScore || 0, fullMark: 100 },
    { subject: 'Flexibility', A: (metrics.flexibilityAngle || 0) / 90 * 100, fullMark: 100 },
  ]

  return (
    <motion.div variants={pageV} initial="initial" animate="animate" exit="exit"
      style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Back */}
      <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <h1 style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Trophy size={26} color="#fbbf24" /> Assessment Results
      </h1>
      {athlete && <p style={{ color: '#64748b', marginBottom: '2rem' }}>Athlete: <span style={{ color: '#22C55E', fontWeight: 600 }}>{athlete.name}</span> · Test: <span style={{ color: 'white' }}>{result.testType}</span></p>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Score */}
        <div className="glass-card" style={{
          padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem',
          background: 'linear-gradient(135deg, rgba(34,211,238,0.05), rgba(168,85,247,0.05))',
          border: '1px solid rgba(34,211,238,0.2)',
        }}>
          <ScoreRing score={result.fitnessScore || 0} />
          <TierBadge tier={result.tier} size="lg" />
          <p style={{ color: '#64748b', fontSize: '0.85rem', textAlign: 'center' }}>
            {result.tier === 'Platinum' ? '🏆 Outstanding performance!' :
              result.tier === 'Gold' ? '🌟 Excellent fitness level!' :
                result.tier === 'Silver' ? '💪 Good effort, keep training!' :
                  '🔥 Great start! Keep improving!'}
          </p>
        </div>

        {/* Radar Chart */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Performance Breakdown</h3>
          <RadarChartComp data={radarData} />
        </div>
      </div>

      {/* Metrics */}
      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '1.25rem' }}>Biomechanical Metrics</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {Object.entries(METRIC_LABELS).map(([key, { label, unit, max, color }]) => {
            const val = metrics[key]
            if (val == null) return null
            const pct = Math.min((val / max) * 100, 100)
            return (
              <div key={key}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.35rem' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 500 }}>{label}</span>
                  <span style={{ color, fontWeight: 700 }}>{val} {unit}</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 3, overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                    style={{ height: '100%', background: color, borderRadius: 3 }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {athlete && (
          <>
            <Link to={`/assess/${athlete.id}`} style={{ textDecoration: 'none' }}>
              <button className="btn-ghost" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RefreshCw size={16} /> New Assessment
              </button>
            </Link>
            <Link to={`/dashboard/${athlete.id}`} style={{ textDecoration: 'none' }}>
              <button className="btn-gradient" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart2 size={16} /> View Dashboard
              </button>
            </Link>
          </>
        )}
      </div>

      <style>{`@media(max-width:640px){ div[style*="gridTemplateColumns: '1fr 1fr'"]{ grid-template-columns:1fr!important; } }`}</style>
    </motion.div>
  )
}

