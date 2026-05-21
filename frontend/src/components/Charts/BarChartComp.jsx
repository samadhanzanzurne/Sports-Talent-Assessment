import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

// Neon green shades for bar chart columns
const COLORS = ['#22C55E', '#4ADE80', '#16A34A', '#86EFAC', '#15803D']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const color = payload[0]?.fill || '#22C55E'
  return (
    <div style={{
      background: 'rgba(0,0,0,0.88)',
      backdropFilter: 'blur(16px)',
      border: `1px solid ${color}55`,
      borderRadius: '0.6rem',
      padding: '0.6rem 1rem',
      boxShadow: '0 4px 24px rgba(0,0,0,0.6)',
    }}>
      <div style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: '0.25rem' }}>{label}</div>
      <div style={{ color, fontWeight: 700, fontSize: '1rem', filter: `drop-shadow(0 0 5px ${color})` }}>
        {payload[0].value}<span style={{ fontSize: '0.75rem', color: '#94A3B8', marginLeft: 3 }}>/100</span>
      </div>
    </div>
  )
}

// Custom glowing bar shape
const GlowBar = (props) => {
  const { x, y, width, height, fill } = props
  return (
    <g>
      <rect x={x - 2} y={y} width={width + 4} height={height} rx={5} ry={5} fill={fill} opacity={0.1} />
      <rect x={x} y={y} width={width} height={height} rx={5} ry={5} fill={fill} opacity={0.85} />
      <rect x={x + 2} y={y + 2} width={width - 4} height={3} rx={2} fill="rgba(255,255,255,0.2)" />
    </g>
  )
}

export default function BarChartComp({ data, dataKey = 'score', xKey = 'name' }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} barSize={32} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid horizontal={true} vertical={false} stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey={xKey} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(34,197,94,0.04)' }} />
        <Bar dataKey={dataKey} shape={<GlowBar />} radius={[5, 5, 0, 0]}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

