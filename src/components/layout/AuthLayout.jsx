import { useEffect } from 'react'
import { Box, Paper, Stack, Typography } from '@mui/material'
import logo from '../../assets/logo.svg'
import appConfig from '../../config/appConfig'
import '../../styles/auth.css'

/** Centered card used by the sign-in, registration and password pages. */
export default function AuthLayout({ title, subtitle, children }) {
  useEffect(() => {
    document.title = `${title} · ${appConfig.appName}`
  }, [title])

  return (
    <Box component="main" className="auth-page">
      <Paper className="auth-card" elevation={8} sx={{ p: { xs: 3, sm: 5 } }}>
        <Stack spacing={1} sx={{ alignItems: 'center', mb: 3, textAlign: 'center' }}>
          <img src={logo} alt="" className="auth-logo" />
          <Typography variant="overline" color="text.secondary">
            {appConfig.appName}
          </Typography>
          <Typography variant="h5" component="h1">
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Stack>
        {children}
      </Paper>
    </Box>
  )
}
