import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { Alert, Box, Link, Stack, TextField, Typography } from '@mui/material'
import AuthLayout from '../../components/layout/AuthLayout'
import PasswordField from '../../components/common/PasswordField'
import SubmitButton from '../../components/common/SubmitButton'
import useForm from '../../hooks/useForm'
import useAuth from '../../context/useAuth'
import useNotification from '../../context/useNotification'
import authService from '../../services/authService'
import { email, matches, maxLength, required, strongPassword, studentNumber } from '../../services/validators'
import { ROUTES } from '../../config/routes'

/** Student self-registration (agents and admins are invited by an admin). */
export default function RegisterPage() {
  const { signIn } = useAuth()
  const { notify } = useNotification()
  const navigate = useNavigate()

  const { formError, submitting, handleSubmit, field } = useForm(
    { fullName: '', email: '', studentNumber: '', password: '', confirmPassword: '' },
    {
      validate: (v) => ({
        fullName: required(v.fullName, 'Full name') || maxLength(v.fullName, 100, 'Full name'),
        email: email(v.email),
        studentNumber: studentNumber(v.studentNumber),
        password: strongPassword(v.password),
        confirmPassword: matches(v.confirmPassword, v.password),
      }),
      submit: async (v) => {
        const response = await authService.register({
          fullName: v.fullName.trim(),
          email: v.email.trim(),
          studentNumber: v.studentNumber.trim(),
          password: v.password,
          confirmPassword: v.confirmPassword,
        })
        signIn(response)
        notify(`Welcome, ${response.user.fullName}! Your account has been created.`)
        navigate(ROUTES.home, { replace: true })
      },
    },
  )

  return (
    <AuthLayout title="Create a student account" subtitle="Submit tickets and follow their status">
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={1}>
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField label="Full name" autoComplete="name" autoFocus {...field('fullName')} />
          <TextField label="University email" type="email" autoComplete="email" {...field('email')} />
          <TextField label="Student number" {...field('studentNumber')} />
          <PasswordField label="Password" autoComplete="new-password" {...field('password')} />
          <PasswordField label="Confirm password" autoComplete="new-password" {...field('confirmPassword')} />
          <SubmitButton loading={submitting}>Create account</SubmitButton>
          <Typography variant="body2" align="center" sx={{ pt: 1 }}>
            Already have an account?{' '}
            <Link component={RouterLink} to={ROUTES.login} sx={{ fontWeight: 600 }}>Sign in</Link>
          </Typography>
        </Stack>
      </Box>
    </AuthLayout>
  )
}
