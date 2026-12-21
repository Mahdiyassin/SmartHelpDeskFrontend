import { useEffect, useState } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, Divider, Paper, Stack, TextField, Typography } from '@mui/material'
import PageHeader from '../components/common/PageHeader'
import useForm from '../hooks/useForm'
import useAuth from '../context/useAuth'
import useNotification from '../context/useNotification'
import profileService from '../services/profileService'
import { parseApiError } from '../services/apiClient'
import { maxLength, required } from '../services/validators'

const Detail = ({ label, value }) => (
  <Box>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
    <Typography>{value || '—'}</Typography>
  </Box>
)

/** The signed-in user's profile: details and name update. */
export default function ProfilePage() {
  const { setUser } = useAuth()
  const { notify } = useNotification()
  const [profile, setProfile] = useState(null)
  const [loadError, setLoadError] = useState(null)

  const { setValues, formError, submitting, handleSubmit, field } = useForm(
    { fullName: '' },
    {
      validate: (v) => ({ fullName: required(v.fullName, 'Full name') || maxLength(v.fullName, 100, 'Full name') }),
      submit: async (v) => {
        const updated = await profileService.update({ fullName: v.fullName.trim() })
        setProfile(updated)
        setUser(updated)
        notify('Profile updated.')
      },
    },
  )

  useEffect(() => {
    let active = true
    profileService.get()
      .then((data) => {
        if (!active) return
        setProfile(data)
        setValues({ fullName: data.fullName })
      })
      .catch((error) => active && setLoadError(parseApiError(error).message))
    return () => { active = false }
  }, [setValues])

  if (loadError) return <Alert severity="error">{loadError}</Alert>
  if (!profile) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>

  return (
    <>
      <PageHeader title="My profile" subtitle="Your account details" />
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 640 }}>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <Detail label="Email" value={profile.email} />
            {profile.studentNumber && <Detail label="Student number" value={profile.studentNumber} />}
            {profile.teamName && <Detail label="Team" value={profile.teamName} />}
          </Stack>
          <Box>
            <Typography variant="caption" color="text.secondary">Roles</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
              {profile.roles.map((role) => <Chip key={role} label={role} size="small" color="primary" variant="outlined" />)}
            </Stack>
          </Box>
          <Divider />
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={1}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <TextField label="Full name" autoComplete="name" {...field('fullName')} />
              <Box>
                <Button type="submit" variant="contained" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Save changes'}
                </Button>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Paper>
    </>
  )
}
