import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Activity, Brain, BarChart2, Camera, Shield, Zap, ArrowRight, ChevronRight } from 'lucide-react'

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  exit: { opacity: 0, y: -20 },
}

const features = [
  { icon: Camera, title: 'Live Pose Detection', desc: 'MediaPipe Pose tracks 33 body landmarks in real-time through your camera.', color: '#22C55E' },
  { icon: Brain, title: 'AI Fitness Scoring', desc: 'Gradient Boosting ML model generates a 0-100 fitness score from biomechanical data.', color: '#16A34A' },
  { icon: Activity, title: '5 Fitness Tests', desc: 'Sit-ups, vertical jump, sprint speed, shuttle run, and flexibility — all automated.', color: '#F59E0B' },
  { icon: BarChart2, title: 'Analytics Dashboard', desc: 'Radar charts, progress trends, and leaderboard comparison for every athlete.', color: '#10B981' },
  { icon: Shield, title: 'Biomechanical Metrics', desc: 'Joint angles, motion phases, movement velocity — real sports science.', color: '#EF4444' },
  { icon: Zap, title: 'Instant Results', desc: 'Upload a video and get scored in seconds. No manual counting.', color: '#F97316' },
]

const stats = [
  { value: '33', label: 'Pose Landmarks' },
  { value: '5', label: 'Fitness Tests' },
  { value: '0-100', label: 'Fitness Score' },
  { value: '4', label: 'Athlete Tiers' },
]

// ── Premium Glass Feature Card ───────────────────────────────────────────────
function FeatureCard({ icon: Icon, title, desc, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{
        y: -8,
        transition: { type: 'spring', stiffness: 300, damping: 20 },
      }}
      style={{
        // Dark glassmorphism base: translucent slate-900/40 equivalent
        background: 'rgba(15, 22, 37, 0.55)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '1.1rem',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        padding: '1.85rem',
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
        // Subtle inner top highlight line (premium glass look)
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
      onHoverStart={e => {
        e.target.style.borderColor = `${color}55`
        e.target.style.boxShadow = `0 0 30px ${color}18, 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)`
      }}
      onHoverEnd={e => {
        e.target.style.borderColor = 'rgba(255,255,255,0.07)'
        e.target.style.boxShadow = 'inset 0 1px 0 rgba(255,255,255,0.06)'
      }}
    >
      {/* Subtle corner radial glow from icon color */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: '120px', height: '120px',
        background: `radial-gradient(circle at 0% 0%, ${color}14 0%, transparent 70%)`,
        borderRadius: '1.1rem',
        pointerEvents: 'none',
      }} />

      {/* Icon Container with glow */}
      <div style={{
        width: 50, height: 50,
        borderRadius: '0.85rem',
        background: `${color}14`,
        border: `1px solid ${color}35`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '1.1rem',
        position: 'relative',
        zIndex: 1,
        // Glowing icon drop-shadow matching the accent color
        boxShadow: `0 0 20px ${color}30, 0 4px 12px rgba(0,0,0,0.3)`,
      }}>
        <Icon
          size={22}
          color={color}
          style={{ filter: `drop-shadow(0 0 6px ${color}90)` }}
        />
      </div>

      <h3 style={{
        fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.05rem',
        marginBottom: '0.5rem', color: '#F1F5F9',
        position: 'relative', zIndex: 1,
      }}>{title}</h3>
      <p style={{
        color: '#64748B', fontSize: '0.875rem', lineHeight: 1.7,
        position: 'relative', zIndex: 1,
      }}>{desc}</p>
    </motion.div>
  )
}

export default function Home() {

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">

      {/* ── Hero ── */}
      <section style={{
        minHeight: '92vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '5rem 1.5rem 4rem',
        background: 'radial-gradient(ellipse 90% 60% at 50% -5%, rgba(34,197,94,0.10) 0%, transparent 65%)',
      }}>

        {/* Badge */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
            padding: '0.45rem 1.1rem', borderRadius: '2rem',
            background: 'rgba(34,197,94,0.08)',
            border: '1px solid rgba(34,197,94,0.3)',
            fontSize: '0.78rem', fontWeight: 700, color: '#22C55E',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            marginBottom: '2rem',
            boxShadow: '0 0 20px rgba(34,197,94,0.12)',
          }}>
            <Zap size={12} fill="#22C55E" /> AI-Powered Sports Talent Assessment
          </div>
        </motion.div>

        {/* Headline — massive, tight-tracked, punchy */}
        <motion.h1
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: 'Outfit', fontWeight: 900,
            fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
            lineHeight: 1.0, letterSpacing: '-0.03em',
            marginBottom: '1.75rem', color: 'var(--text-primary)',
            maxWidth: 820,
          }}
        >
          Discover Athletic<br />
          <span style={{
            background: 'linear-gradient(135deg, #22C55E 0%, #4ADE80 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            display: 'inline-block',
            filter: 'drop-shadow(0 0 30px rgba(34,197,94,0.35))',
          }}>
            Potential with AI
          </span>
        </motion.h1>

        {/* Subtext — larger, muted slate */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          style={{
            fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
            color: '#94A3B8', maxWidth: 580,
            lineHeight: 1.75, marginBottom: '2.75rem',
            fontWeight: 400,
          }}
        >
          Use your smartphone camera to analyze athlete fitness tests — automatically count reps, measure jump height, time sprints, and generate AI-powered fitness scores.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}
        >
          <Link to="/athletes/new" style={{ textDecoration: 'none' }}>
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 18 }}
              style={{
                padding: '0.95rem 2.2rem',
                borderRadius: '0.875rem',
                fontSize: '1.05rem', fontWeight: 700,
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
                color: 'white',
                boxShadow: '0 0 25px rgba(34,197,94,0.45), 0 4px 20px rgba(0,0,0,0.4)',
                letterSpacing: '0.01em',
              }}
            >
              Get Started <ArrowRight size={18} />
            </motion.button>
          </Link>

          <Link to="/athletes" style={{ textDecoration: 'none' }}>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 18 }}
              style={{
                padding: '0.95rem 2.2rem',
                borderRadius: '0.875rem',
                fontSize: '1.05rem', fontWeight: 600,
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#94A3B8', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                transition: 'border-color 0.2s, color 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(34,197,94,0.4)'
                e.currentTarget.style.color = '#22C55E'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                e.currentTarget.style.color = '#94A3B8'
              }}
            >
              View Athletes <ChevronRight size={16} />
            </motion.button>
          </Link>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          style={{
            display: 'flex', gap: '2.5rem', flexWrap: 'wrap',
            justifyContent: 'center', marginTop: '4.5rem',
            padding: '1.5rem 2.5rem',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '1.25rem',
            backdropFilter: 'blur(12px)',
          }}
        >
          {stats.map(({ value, label }, i) => (
            <div key={label} style={{ textAlign: 'center', minWidth: 70 }}>
              <div style={{
                fontFamily: 'Outfit', fontSize: '2.4rem', fontWeight: 800,
                background: 'linear-gradient(135deg, #22C55E, #4ADE80)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text', lineHeight: 1.1,
              }}>{value}</div>
              <div style={{ color: '#475569', fontSize: '0.78rem', fontWeight: 600, marginTop: '0.3rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '4rem 1.5rem' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '3.5rem' }}
        >
          <h2 style={{
            fontFamily: 'Outfit', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)',
            fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em',
          }}>
            Everything you need to assess{' '}
            <span style={{
              background: 'linear-gradient(135deg, #22C55E, #4ADE80)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>athletic talent</span>
          </h2>
          <p style={{ color: '#64748B', marginTop: '0.75rem', fontSize: '1rem' }}>
            Powered by computer vision and machine learning
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.25rem' }}>
          {features.map(({ icon: Icon, title, desc, color }, i) => (
            <FeatureCard key={title} icon={Icon} title={title} desc={desc} color={color} delay={0.08 * i} />
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section style={{ maxWidth: 720, margin: '0 auto 6rem', padding: '0 1.5rem', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}
          className="glass-card"
          style={{
            padding: '3.5rem 2.5rem',
            background: 'linear-gradient(135deg, rgba(34,197,94,0.07), rgba(74,222,128,0.07))',
            border: '1px solid rgba(34,197,94,0.18)',
            boxShadow: '0 0 60px rgba(34,197,94,0.06), 0 0 60px rgba(74,222,128,0.06)',
          }}
        >
          <h2 style={{
            fontFamily: 'Outfit', fontWeight: 800,
            fontSize: 'clamp(1.5rem, 4vw, 2rem)',
            marginBottom: '1rem', color: 'var(--text-primary)',
            letterSpacing: '-0.02em',
          }}>
            Ready to assess your{' '}
            <span style={{
              background: 'linear-gradient(135deg, #22C55E, #4ADE80)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>first athlete?</span>
          </h2>
          <p style={{ color: '#94A3B8', marginBottom: '2rem', fontSize: '1.05rem', lineHeight: 1.7 }}>
            Register an athlete profile and run your first AI fitness assessment in minutes.
          </p>
          <Link to="/athletes/new" style={{ textDecoration: 'none' }}>
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 18 }}
              style={{
                padding: '0.95rem 2.5rem', borderRadius: '0.875rem',
                fontSize: '1.05rem', fontWeight: 700,
                border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
                color: 'white',
                boxShadow: '0 0 25px rgba(34,197,94,0.4), 0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              Register First Athlete
            </motion.button>
          </Link>
        </motion.div>
      </section>

    </motion.div>
  )
}

