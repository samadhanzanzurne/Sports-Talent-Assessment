import { motion } from 'framer-motion'

// Metallic gradient configs for each tier
const TIER_CONFIG = {
  Bronze: {
    emoji: '🥉',
    gradient: 'linear-gradient(135deg, #92400E 0%, #D97706 40%, #B45309 70%, #78350F 100%)',
    border: 'rgba(217, 119, 6, 0.6)',
    glow: 'rgba(217, 119, 6, 0.35)',
    text: '#FDE68A',
    shine: 'rgba(255,220,120,0.15)',
  },
  Silver: {
    emoji: '🥈',
    gradient: 'linear-gradient(135deg, #475569 0%, #94A3B8 40%, #64748B 70%, #334155 100%)',
    border: 'rgba(148, 163, 184, 0.55)',
    glow: 'rgba(148, 163, 184, 0.3)',
    text: '#E2E8F0',
    shine: 'rgba(255,255,255,0.15)',
  },
  Gold: {
    emoji: '🥇',
    gradient: 'linear-gradient(135deg, #92400E 0%, #FBBF24 35%, #F59E0B 60%, #B45309 100%)',
    border: 'rgba(251, 191, 36, 0.6)',
    glow: 'rgba(251, 191, 36, 0.4)',
    text: '#FEF3C7',
    shine: 'rgba(255,245,180,0.2)',
  },
  Platinum: {
    emoji: '💎',
    gradient: 'linear-gradient(135deg, #4C1D95 0%, #16A34A 35%, #22C55E 65%, #7C3AED 100%)',
    border: 'rgba(168, 85, 247, 0.65)',
    glow: 'rgba(168, 85, 247, 0.45)',
    text: '#F0ABFC',
    shine: 'rgba(200,150,255,0.2)',
  },
}

const SIZES = {
  sm:  { fontSize: '0.7rem',  padding: '0.25rem 0.7rem',  borderRadius: '2rem',   borderWidth: 1 },
  md:  { fontSize: '0.82rem', padding: '0.35rem 0.95rem', borderRadius: '2rem',   borderWidth: 1 },
  lg:  { fontSize: '1.05rem', padding: '0.5rem 1.4rem',   borderRadius: '2.5rem', borderWidth: 1.5 },
  xl:  { fontSize: '1.3rem',  padding: '0.65rem 1.8rem',  borderRadius: '3rem',   borderWidth: 2 },
}

export default function TierBadge({ tier, size = 'md' }) {
  if (!tier) return null
  const cfg = TIER_CONFIG[tier] || TIER_CONFIG.Bronze
  const sz = SIZES[size] || SIZES.md

  return (
    <motion.span
      whileHover={{ scale: 1.07 }}
      transition={{ type: 'spring', stiffness: 350, damping: 20 }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        background: cfg.gradient,
        border: `${sz.borderWidth}px solid ${cfg.border}`,
        borderRadius: sz.borderRadius,
        padding: sz.padding,
        fontSize: sz.fontSize,
        fontWeight: 800,
        color: cfg.text,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
        // Outer metallic glow
        boxShadow: `0 0 18px ${cfg.glow}, 0 2px 8px rgba(0,0,0,0.5), inset 0 1px 0 ${cfg.shine}`,
        // Text shadow for depth
        textShadow: `0 1px 3px rgba(0,0,0,0.5)`,
        userSelect: 'none',
      }}
    >
      <span style={{ fontSize: sz.fontSize }}>{cfg.emoji}</span>
      {tier}
    </motion.span>
  )
}

