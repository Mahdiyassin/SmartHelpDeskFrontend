import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Typography } from '@mui/material'
import { ROUTES } from '../config/routes'

export default function ForbiddenPage() {
  return (
    <Box sx={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textAlign: 'center' }}>
      <Typography variant="h3" color="warning.main" sx={{ fontWeight: 700 }}>403</Typography>
      <Typography variant="h6">You don't have access to this page.</Typography>
      <Button component={RouterLink} to={ROUTES.home} variant="contained">Go home</Button>
    </Box>
  )
}
