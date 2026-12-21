import { useEffect } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import useForm from '../../hooks/useForm'
import useLookup from '../../hooks/useLookup'
import { teamsService } from '../../services/masterDataServices'
import usersService from '../../services/usersService'
import { maxLength, required, studentNumber } from '../../services/validators'
import { EDITABLE_ROLES, ROLES } from '../../config/roles'

/** Edit a user's name, role and student number (students only). */
export default function EditUserDialog({ user, isSelf, onClose, onSaved }) {
  const teams = useLookup(teamsService)
  const { values, setValues, setFormError, formError, submitting, handleSubmit, field } = useForm(
    { fullName: '', role: '', studentNumber: '', teamId: '' },
    {
      validate: (v) => ({
        // Optional while the invitation is pending (the user sets it when registering)
        fullName: (user?.status === 'Pending' ? undefined : required(v.fullName, 'Full name')) || maxLength(v.fullName, 100, 'Full name'),
        role: required(v.role, 'Role'),
        studentNumber: v.role === ROLES.student ? studentNumber(v.studentNumber) : undefined,
      }),
      submit: async (v) => {
        const saved = await usersService.update(user.id, {
          fullName: v.fullName.trim() || null,
          role: v.role,
          studentNumber: v.role === ROLES.student ? v.studentNumber.trim() : null,
          teamId: v.role === ROLES.agent && v.teamId ? Number(v.teamId) : null,
        })
        onSaved(saved)
      },
    },
  )

  // Fill the form with the selected user
  useEffect(() => {
    if (user) {
      setValues({ fullName: user.fullName ?? '', role: user.role ?? '', studentNumber: user.studentNumber ?? '', teamId: user.teamId ?? '' })
      setFormError(null)
    }
  }, [user, setValues, setFormError])

  return (
    <Dialog open={!!user} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Edit user</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Email" value={user?.email ?? ''} disabled helperText=" " />
            <TextField label={user?.status === 'Pending' ? 'Full name (optional until registered)' : 'Full name'} autoFocus {...field('fullName')} />
            <TextField select label="Role" disabled={isSelf} {...field('role')}
              helperText={isSelf ? 'You cannot change your own role.' : field('role').helperText}>
              {EDITABLE_ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
            </TextField>
            {values.role === ROLES.student && <TextField label="Student number" {...field('studentNumber')} />}
            {values.role === ROLES.agent && (
              <TextField select label="Team" {...field('teamId')}>
                <MenuItem value="">No team</MenuItem>
                {teams.map((team) => <MenuItem key={team.id} value={team.id}>{team.name}</MenuItem>)}
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>{submitting ? 'Saving…' : 'Save'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
