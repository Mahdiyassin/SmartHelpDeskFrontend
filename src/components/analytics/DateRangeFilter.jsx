import { Button, ButtonGroup, Stack, TextField } from '@mui/material'
import { isoDate } from '../../services/format'

const daysAgo = (days) => { const d = new Date(); d.setDate(d.getDate() - days); return isoDate(d) }

const PRESETS = [
  { label: '7 days', days: 6 },
  { label: '30 days', days: 29 },
  { label: '90 days', days: 89 },
]

/** UC-12 step 2: date range (quick presets or custom dates). */
export default function DateRangeFilter({ from, to, onChange, children }) {
  const today = isoDate(new Date())
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
      <ButtonGroup size="small" variant="outlined">
        {PRESETS.map((p) => (
          <Button key={p.label} variant={from === daysAgo(p.days) && to === today ? 'contained' : 'outlined'}
            onClick={() => onChange({ from: daysAgo(p.days), to: today })}>{p.label}</Button>
        ))}
      </ButtonGroup>
      <TextField size="small" type="date" label="From" value={from} onChange={(e) => onChange({ from: e.target.value, to })}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: to } }} />
      <TextField size="small" type="date" label="To" value={to} onChange={(e) => onChange({ from, to: e.target.value })}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: from, max: today } }} />
      {children}
    </Stack>
  )
}
