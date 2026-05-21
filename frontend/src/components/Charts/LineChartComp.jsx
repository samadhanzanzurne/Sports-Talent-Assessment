import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts'

const CustomTooltip = ({ active, payload, label, tooltipLabel }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(0,0,0,0.88)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(34,197,94,0.3)',
      borderRadius: '0.6rem',
      padding: '0.6rem 1rem',
      boxShadow: '0 4px 24px rgba(0,0,0,0.6)',
    }}>
      <div style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: '0.25rem' }}>{label}</div>
      <div style={{
        color: '#22C55E', fontWeight: 700, fontSize: '1rem',
        filter: 'drop-shadow(0 0 5px rgba(34,197,94,0.6))',
      }}>
        {payload[0].value} <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{tooltipLabel}</span>
      </div>
    </div>
  )
}

export default function LineChartComp({ data, dataKey = 'score', label = 'Fitness Score', color = '#22C55E' }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22C55E" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
          </linearGradient>
          <filter id="lineGlow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* Very faint horizontal grid only */}
        <CartesianGrid horizontal={true} vertical={false} stroke="rgba(255,255,255,0.05)" />
        <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip tooltipLabel={label} />} />
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke="#22C55E"
          strokeWidth={3}
          fill="url(#lineAreaGrad)"
          dot={{ fill: '#22C55E', r: 5, stroke: '#080C0E', strokeWidth: 2, filter: 'drop-shadow(0 0 5px #22C55E)' }}
          activeDot={{ r: 7, fill: '#22C55E', stroke: '#080C0E', strokeWidth: 2, filter: 'drop-shadow(0 0 8px #22C55E)' }}
          filter="url(#lineGlow)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

