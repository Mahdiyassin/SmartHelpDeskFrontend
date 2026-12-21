import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Alert, Box, Link, Stack, TextField, Typography } from '@mui/material'
import AuthLayout from '../../components/layout/AuthLayout'
import SubmitButton from '../../components/common/SubmitButton'
import useForm from '../../hooks/useForm'
import authService from '../../services/authService'
import { email } from '../../services/validators'
import { ROUTES } from '../../config/routes'

/** Sends a reset-password link by email. */
export default function ForgotPasswordPage() {
  const [sentMessage, setSentMessage] = useState(null)

  const { formError, submitting, handleSubmit, field } = useForm(
    { email: '' },
    {
      validate: (v) => ({ email: email(v.email) }),
      submit: async (v) => {
        const response = await authService.forgotPassword({ email: v.email.trim() })
        setSentMessage(response.message)
      },
    },
  )

  return (
    <AuthLayout title="Forgot your password?" subtitle="We will email you a link to set a new one">
      {sentMessage ? (
        <Stack spacing={2}>
          <Alert severity="success">{sentMessage}</Alert>
          <Typography variant="body2" color="text.secondary">The link expires in 60 minutes. Check your spam folder too.</Typography>
          <Link component={RouterLink} to={ROUTES.login} sx={{ fontWeight: 600 }}>Back to sign in</Link>
        </Stack>
      ) : (
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={1}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Email" type="email" autoComplete="email" autoFocus {...field('email')} />
            <SubmitButton loading={submitting}>Send reset link</SubmitButton>
            <Typography variant="body2" align="center" sx={{ pt: 1 }}>
              <Link component={RouterLink} to={ROUTES.login}>Back to sign in</Link>
            </Typography>
          </Stack>
        </Box>
      )}
    </AuthLayout>
  )
}
