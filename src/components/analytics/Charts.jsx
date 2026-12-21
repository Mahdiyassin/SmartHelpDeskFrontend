import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART } from '../../styles/chartTheme'

const axisProps = { stroke: CHART.axis, tick: { fill: CHART.axis, fontSize: 12 }, tickLine: false }
const tooltipProps = {
  cursor: { fill: 'rgba(0,0,0,0.04)' },
  contentStyle: { borderRadius: 8, border: `1px solid ${CHART.grid}`, fontSize: 13 },
  labelStyle: { color: CHART.text, fontWeight: 600 },
}

/** Tickets per day: created vs closed (two series, legend + tooltip). */
export function DailyBars({ data }) {
  const rows = data.map((d) => ({ ...d, day: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} barGap={2} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis dataKey="day" {...axisProps} minTickGap={16} />
        <YAxis allowDecimals={false} {...axisProps} axisLine={false} />
        <Tooltip {...tooltipProps} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 13, color: CHART.text }} />
        <Bar dataKey="created" name="Created" fill={CHART.series[0]} radius={CHART.barRadius} maxBarSize={18} />
        <Bar dataKey="closed" name="Closed" fill={CHART.series[1]} radius={CHART.barRadius} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Counts by name (category, team, status…): one series, horizontal bars with the value at the end. */
export function CountBars({ data, name = 'Tickets' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={CHART.grid} horizontal={false} />
        <XAxis type="number" allowDecimals={false} {...axisProps} axisLine={false} />
        <YAxis type="category" dataKey="name" width={120} {...axisProps} />
        <Tooltip {...tooltipProps} />
        <Bar dataKey="count" name={name} fill={CHART.series[0]} radius={CHART.barRadiusHorizontal} maxBarSize={20}>
          <LabelList dataKey="count" position="right" fill={CHART.text} fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
