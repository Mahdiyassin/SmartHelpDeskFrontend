import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Box, CircularProgress, Link, Stack, TextField } from '@mui/material'
import AuthLayout from '../../components/layout/AuthLayout'
import PasswordField from '../../components/common/PasswordField'
import SubmitButton from '../../components/common/SubmitButton'
import useForm from '../../hooks/useForm'
import useAuth from '../../context/useAuth'
import useNotification from '../../context/useNotification'
import authService from '../../services/authService'
import { parseApiError } from '../../services/apiClient'
import { matches, maxLength, required, strongPassword } from '../../services/validators'
import { ROUTES } from '../../config/routes'

/** Invited agent/admin completes the registration (/accept-invitation?token=...). */
export default function AcceptInvitationPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const { notify } = useNotification()
  const [invitation, setInvitation] = useState(null)
  const [loadError, setLoadError] = useState(token ? null : 'The invitation link is missing or incomplete.')

  const { setValues, formError, submitting, handleSubmit, field } = useForm(
    { fullName: '', password: '', confirmPassword: '' },
    {
      validate: (v) => ({
        fullName: required(v.fullName, 'Full name') || maxLength(v.fullName, 100, 'Full name'),
        password: strongPassword(v.password),
        confirmPassword: matches(v.confirmPassword, v.password),
      }),
      submit: async (v) => {
        const response = await authService.acceptInvitation({ token, fullName: v.fullName.trim(), password: v.password, confirmPassword: v.confirmPassword })
        signIn(response)
        notify('Your registration is complete. Welcome!')
        navigate(ROUTES.home, { replace: true })
      },
    },
  )

  // Load the invitation (email, role, suggested name) to show and pre-fill the form
  useEffect(() => {
    if (!token) return
    let active = true
    authService.getInvitation(token)
      .then((data) => {
        if (!active) return
        setInvitation(data)
        setValues((current) => ({ ...current, fullName: data.fullName ?? '' }))
      })
      .catch((error) => active && setLoadError(parseApiError(error).message))
    return () => { active = false }
  }, [token, setValues])

  if (loadError) {
    return (
      <AuthLayout title="Complete your registration">
        <Stack spacing={2}>
          <Alert severity="error">{loadError} Ask your administrator to resend the invitation.</Alert>
          <Link component={RouterLink} to={ROUTES.login} sx={{ fontWeight: 600 }}>Go to sign in</Link>
        </Stack>
      </AuthLayout>
    )
  }

  if (!invitation) {
    return (
      <AuthLayout title="Complete your registration">
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Complete your registration" subtitle={`You were invited as ${invitation.role}`}>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={1}>
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField label="Email" value={invitation.email} disabled helperText=" " />
          <TextField label="Full name" autoComplete="name" autoFocus {...field('fullName')} />
          <PasswordField label="Password" autoComplete="new-password" {...field('password')} />
          <PasswordField label="Confirm password" autoComplete="new-password" {...field('confirmPassword')} />
          <SubmitButton loading={submitting}>Complete registration</SubmitButton>
        </Stack>
      </Box>
    </AuthLayout>
  )
}
