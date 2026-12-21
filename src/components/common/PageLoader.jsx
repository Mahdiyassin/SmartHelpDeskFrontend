import { Box, CircularProgress } from '@mui/material'

/** Shown while a page is loading. */
export default function PageLoader() {
  return (
    <Box sx={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress />
    </Box>
  )
}
