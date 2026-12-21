import { Paper, Typography } from '@mui/material'

/** One headline number (no chart needed). */
export default function StatTile({ label, value, hint, tone }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: 1, minWidth: 160 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5, color: tone === 'bad' ? 'error.main' : 'text.primary' }}>{value}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </Paper>
  )
}
