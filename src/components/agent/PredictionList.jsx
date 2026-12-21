import { Chip, Stack, Typography } from '@mui/material'
import { formatPercent } from '../../services/format'

/** UC-05 result: what each model predicted and how confident it was. */
export default function PredictionList({ predictions }) {
  if (!predictions?.length) return <Typography variant="body2" color="text.secondary">No predictions (AI unavailable).</Typography>
  return (
    <Stack spacing={1}>
      {predictions.map((p) => (
        <Stack key={p.id} direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="body2">
            {p.modelType === 'Category' ? 'Category' : 'Priority'}: <b>{p.predictedCategory ?? p.predictedUrgency ?? 'none'}</b>
          </Typography>
          <Chip size="small" variant="outlined" label={formatPercent(Number(p.confidence))} />
        </Stack>
      ))}
    </Stack>
  )
}
