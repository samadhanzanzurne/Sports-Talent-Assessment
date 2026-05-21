import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, ResponsiveContainer
} from 'recharts'

const CustomTick = ({ x, y, payload }) => (
  <text x={x} y={y} fill="#94A3B8" fontSize={11} textAnchor="middle" dominantBaseline="central"
    fontFamily="Inter, sans-serif" fontWeight={500}>
    {payload.value}
  </text>
)

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(0,0,0,0.85)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(34,197,94,0.3)',
      borderRadius: '0.6rem',
      padding: '0.5rem 0.9rem',
      color: '#fff',
      fontSize: '0.8rem',
      fontWeight: 600,
      boxShadow: '0 4px 24px rgba(0,0,0,0.6)',
    }}>
      <span style={{ color: '#22C55E' }}>{payload[0].payload.subject}</span>
      {' — '}
      <span>{Math.round(payload[0].value)}%</span>
    </div>
  )
}

export default function RadarChartComp({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <RadarChart data={data} cx="50%" cy="50%">
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22C55E" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#4ADE80" stopOpacity={0.1} />
          </linearGradient>
          <filter id="radarGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* Very faint grid lines */}
        <PolarGrid stroke="rgba(255,255,255,0.07)" strokeDasharray="4 4" />
        <PolarAngleAxis dataKey="subject" tick={<CustomTick />} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          dataKey="A"
          stroke="#22C55E"
          fill="url(#radarFill)"
          strokeWidth={2.5}
          filter="url(#radarGlow)"
          dot={{ r: 4, fill: '#22C55E', stroke: '#080C0E', strokeWidth: 2, filter: 'drop-shadow(0 0 5px #22C55E)' }}
        />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  )
}

