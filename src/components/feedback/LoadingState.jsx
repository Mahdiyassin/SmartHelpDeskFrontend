import { Box, Skeleton, Stack } from '@mui/material'
import { visuallyHidden } from '../../styles/a11y'

/** Placeholder rows while a list loads; announced once to screen readers. */
export default function LoadingState({ label = 'Loading…', rows = 3, height = 72 }) {
  return (
    <Box role="status" aria-live="polite" aria-busy="true" sx={{ p: 2 }}>
      <Box component="span" sx={visuallyHidden}>{label}</Box>
      <Stack spacing={1.5} aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => <Skeleton key={i} variant="rounded" height={height} />)}
      </Stack>
    </Box>
  )
}

