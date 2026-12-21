import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Box, Link, Stack, TextField, Typography } from '@mui/material'
import AuthLayout from '../../components/layout/AuthLayout'
import PasswordField from '../../components/common/PasswordField'
import SubmitButton from '../../components/common/SubmitButton'
import useForm from '../../hooks/useForm'
import useAuth from '../../context/useAuth'
import authService from '../../services/authService'
import { email, required } from '../../services/validators'
import { ROUTES } from '../../config/routes'

/** UC-01 Sign in. */
export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || ROUTES.home

  const { formError, submitting, handleSubmit, field } = useForm(
    { email: '', password: '' },
    {
      validate: (v) => ({ email: email(v.email), password: required(v.password, 'Password') }),
      submit: async (v) => {
        const response = await authService.login({ email: v.email.trim(), password: v.password })
        signIn(response)
        navigate(redirectTo, { replace: true })
      },
    },
  )

  return (
    <AuthLayout title="Sign in" subtitle="Use your university email and password">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={1}>
          {location.state?.message && <Alert severity="success">{location.state.message}</Alert>}
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField label="Email" type="email" autoComplete="email" autoFocus {...field('email')} />
          <PasswordField label="Password" autoComplete="current-password" {...field('password')} />
          <Box sx={{ textAlign: 'right', mt: -1 }}>
            <Link component={RouterLink} to={ROUTES.forgotPassword} variant="body2">Forgot password?</Link>
          </Box>
          <SubmitButton loading={submitting}>Sign in</SubmitButton>
          <Typography variant="body2" align="center" sx={{ pt: 1 }}>
            New student?{' '}
            <Link component={RouterLink} to={ROUTES.register} sx={{ fontWeight: 600 }}>Create an account</Link>
          </Typography>
        </Stack>
      </Box>
    </AuthLayout>
  )
}
