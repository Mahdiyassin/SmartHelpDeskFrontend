import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Box, Link, Stack, Typography } from '@mui/material'
import AuthLayout from '../../components/layout/AuthLayout'
import PasswordField from '../../components/common/PasswordField'
import SubmitButton from '../../components/common/SubmitButton'
import useForm from '../../hooks/useForm'
import authService from '../../services/authService'
import { matches, strongPassword } from '../../services/validators'
import { ROUTES } from '../../config/routes'

/** New password with the token from the reset email (/reset-password?token=...). */
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const navigate = useNavigate()

  const { formError, submitting, handleSubmit, field } = useForm(
    { newPassword: '', confirmPassword: '' },
    {
      validate: (v) => ({ newPassword: strongPassword(v.newPassword), confirmPassword: matches(v.confirmPassword, v.newPassword) }),
      submit: async (v) => {
        const response = await authService.resetPassword({ token, newPassword: v.newPassword, confirmPassword: v.confirmPassword })
        navigate(ROUTES.login, { replace: true, state: { message: response.message } })
      },
    },
  )

  if (!token) {
    return (
      <AuthLayout title="Reset password">
        <Stack spacing={2}>
          <Alert severity="error">The reset link is missing or incomplete. Request a new one.</Alert>
          <Link component={RouterLink} to={ROUTES.forgotPassword} sx={{ fontWeight: 600 }}>Request a new link</Link>
        </Stack>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Set a new password">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={1}>
          {formError && (
            <Alert severity="error">
              {formError}{' '}
              <Link component={RouterLink} to={ROUTES.forgotPassword}>Request a new link</Link>
            </Alert>
          )}
          <PasswordField label="New password" autoComplete="new-password" autoFocus {...field('newPassword')} />
          <PasswordField label="Confirm new password" autoComplete="new-password" {...field('confirmPassword')} />
          <SubmitButton loading={submitting}>Reset password</SubmitButton>
          <Typography variant="body2" align="center" sx={{ pt: 1 }}>
            <Link component={RouterLink} to={ROUTES.login}>Back to sign in</Link>
          </Typography>
        </Stack>
      </Box>
    </AuthLayout>
  )
}
