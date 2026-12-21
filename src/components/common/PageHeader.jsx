import { useEffect } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import appConfig from '../../config/appConfig'

/** Page title (the page's only h1, also the browser tab title), optional subtitle and action buttons. */
export default function PageHeader({ title, subtitle, actions }) {
  useEffect(() => {
    document.title = `${title} · ${appConfig.appName}`
  }, [title])

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
      <Box>
        <Typography variant="h5" component="h1">{title}</Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </Box>
      {actions && <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>{actions}</Stack>}
    </Stack>
  )
}
