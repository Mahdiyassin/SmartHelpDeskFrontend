import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import useForm from '../../hooks/useForm'
import useLookup from '../../hooks/useLookup'
import { teamsService } from '../../services/masterDataServices'
import usersService from '../../services/usersService'
import { email, maxLength, required } from '../../services/validators'
import { INVITE_ROLES, ROLES } from '../../config/roles'

const EMPTY = { email: '', role: ROLES.agent, fullName: '', teamId: '' }

/** Invite an agent or an admin by email (they complete the registration from the link). */
export default function InviteUserDialog({ open, onClose, onInvited }) {
  const teams = useLookup(teamsService)
  const { values, setValues, setFormError, formError, submitting, handleSubmit, field } = useForm(EMPTY, {
    validate: (v) => ({
      email: email(v.email),
      role: required(v.role, 'Role'),
      fullName: maxLength(v.fullName, 100, 'Full name'),
    }),
    submit: async (v) => {
      const user = await usersService.invite({
        email: v.email.trim(),
        role: v.role,
        fullName: v.fullName.trim() || null,
        teamId: v.role === ROLES.agent && v.teamId ? Number(v.teamId) : null,
      })
      setValues(EMPTY)
      onInvited(user)
    },
  })

  const handleClose = () => {
    if (submitting) return
    setValues(EMPTY)
    setFormError(null)
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Invite a user</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            An email with a registration link (valid 72 hours) is sent to the user. Students register themselves.
          </DialogContentText>
          <Stack spacing={1}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Email" type="email" autoFocus {...field('email')} />
            <TextField select label="Role" {...field('role')}>
              {INVITE_ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
            </TextField>
            <TextField label="Full name (optional)" {...field('fullName')} />
            {values.role === ROLES.agent && (
              <TextField select label="Team (optional)" {...field('teamId')}>
                <MenuItem value="">No team</MenuItem>
                {teams.map((team) => <MenuItem key={team.id} value={team.id}>{team.name}</MenuItem>)}
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>{submitting ? 'Sending…' : 'Send invitation'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
