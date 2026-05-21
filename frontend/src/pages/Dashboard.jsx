import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getAthlete, getAthleteAssessments } from '../api/client'
import RadarChartComp from '../components/Charts/RadarChartComp'
import LineChartComp from '../components/Charts/LineChartComp'
import BarChartComp from '../components/Charts/BarChartComp'
import TierBadge from '../components/TierBadge'
import { BarChart2, PlayCircle, Calendar } from 'lucide-react'
import useAppStore from '../store/useAppStore'

const pageV = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } }

const TEST_LABELS = { situps: 'Sit-Ups', jump: 'Jump', sprint: 'Sprint', shuttle: 'Shuttle', flexibility: 'Flex' }

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function Dashboard() {
  const { id } = useParams()
  const { showToast } = useAppStore()
  const [athlete, setAthlete] = useState(null)
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getAthlete(id), getAthleteAssessments(id)])
      .then(([ath, asms]) => { setAthlete(ath); setAssessments(asms) })
      .catch(() => showToast('Failed to load dashboard', 'error'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ textAlign: 'center', padding: '6rem', color: '#64748b' }}>Loading dashboard...</div>
  if (!athlete) return null

  // Latest assessment for radar chart
  const latest = assessments[0]
  const latestMetrics = latest?.metrics || {}

  const radarData = [
    { subject: 'Sit-Ups', A: Math.min((latestMetrics.repCount || 0) / 60 * 100, 100), fullMark: 100 },
    { subject: 'Jump', A: Math.min((latestMetrics.jumpHeight || 0) / 85 * 100, 100), fullMark: 100 },
    { subject: 'Sprint', A: Math.min((latestMetrics.sprintSpeed || 0) / 12 * 100, 100), fullMark: 100 },
    { subject: 'Agility', A: latestMetrics.agilityScore || 0, fullMark: 100 },
    { subject: 'Flex', A: Math.min((latestMetrics.flexibilityAngle || 0) / 90 * 100, 100), fullMark: 100 },
  ]

  // Score over time (LineChart)
  const lineData = [...assessments].reverse().map(a => ({
    date: formatDate(a.createdAt),
    score: a.fitnessScore || 0,
  }))

  // Test-type breakdown (BarChart)
  const testBreakdown = {}
  assessments.forEach(a => {
    if (!testBreakdown[a.testType]) testBreakdown[a.testType] = []
    testBreakdown[a.testType].push(a.fitnessScore || 0)
  })
  const barData = Object.entries(testBreakdown).map(([type, scores]) => ({
    name: TEST_LABELS[type] || type,
    score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  }))

  const avgScore = assessments.length
    ? Math.round(assessments.reduce((s, a) => s + (a.fitnessScore || 0), 0) / assessments.length)
    : 0

  return (
    <motion.div variants={pageV} initial="initial" animate="animate" exit="exit"
      style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <BarChart2 size={26} color="#22C55E" /> {athlete.name}'s Dashboard
          </h1>
          <p style={{ color: '#64748b' }}>{athlete.sport} · Age {athlete.age} · {assessments.length} assessments</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {athlete.latestTier && <TierBadge tier={athlete.latestTier} size="md" />}
          <Link to={`/assess/${id}`} style={{ textDecoration: 'none' }}>
            <button className="btn-gradient" style={{ padding: '0.65rem 1.25rem', borderRadius: '0.75rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlayCircle size={16} /> New Assessment
            </button>
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Latest Score', value: latest?.fitnessScore?.toFixed(1) || '—', color: '#22C55E' },
          { label: 'Avg Score', value: avgScore || '—', color: '#16A34A' },
          { label: 'Assessments', value: assessments.length, color: '#f59e0b' },
          { label: 'Best Score', value: assessments.length ? Math.max(...assessments.map(a => a.fitnessScore || 0)).toFixed(1) : '—', color: '#10b981' },
        ].map(({ label, value, color }) => (
          <motion.div key={label} className="glass-card" style={{ padding: '1.25rem', textAlign: 'center' }} whileHover={{ y: -2 }}>
            <div style={{ fontFamily: 'Outfit', fontSize: '2rem', fontWeight: 800, color, marginBottom: '0.25rem' }}>{value}</div>
            <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 500 }}>{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Latest Performance Radar</h3>
          {latest ? <RadarChartComp data={radarData} /> : <p style={{ color: '#64748b', textAlign: 'center', padding: '3rem 0' }}>No data yet</p>}
        </div>
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Score Progress Over Time</h3>
          {lineData.length > 0 ? <LineChartComp data={lineData} dataKey="score" label="Fitness Score" /> : <p style={{ color: '#64748b', textAlign: 'center', padding: '3rem 0' }}>No history yet</p>}
        </div>
      </div>

      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.95rem' }}>Average Score by Test Type</h3>
        {barData.length > 0 ? <BarChartComp data={barData} dataKey="score" xKey="name" /> : <p style={{ color: '#64748b', textAlign: 'center', padding: '3rem 0' }}>No assessments yet</p>}
      </div>

      {/* History */}
      {assessments.length > 0 && (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={16} /> Assessment History
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  {['Date', 'Test', 'Score', 'Tier', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', color: '#64748b', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assessments.map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#94a3b8' }}>{formatDate(a.createdAt)}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'white', fontWeight: 500 }}>{TEST_LABELS[a.testType] || a.testType}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className="gradient-text" style={{ fontWeight: 700 }}>{a.fitnessScore?.toFixed(1) || '—'}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}><TierBadge tier={a.tier} size="sm" /></td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <Link to={`/results/${a.id}`} style={{ color: '#22C55E', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 600 }}>View →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`@media(max-width:640px){ div[style*="gridTemplateColumns: '1fr 1fr'"]{ grid-template-columns:1fr!important; } }`}</style>
    </motion.div>
  )
}

