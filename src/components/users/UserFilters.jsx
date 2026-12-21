import { Button, MenuItem, Paper, Stack, TextField } from '@mui/material'
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined'
import { ROLES, USER_STATUSES } from '../../config/roles'

const ALL_ROLES = Object.values(ROLES)

/** Users grid filters: name, email, role and status. */
export default function UserFilters({ filters, onChange, onReset }) {
  const handle = (event) => onChange({ ...filters, [event.target.name]: event.target.value })

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
        <TextField size="small" label="Name" name="name" value={filters.name} onChange={handle} />
        <TextField size="small" label="Email" name="email" value={filters.email} onChange={handle} />
        <TextField size="small" select label="Role" name="role" value={filters.role} onChange={handle} sx={{ minWidth: { md: 160 } }}>
          <MenuItem value="">All roles</MenuItem>
          {ALL_ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
        </TextField>
        <TextField size="small" select label="Status" name="status" value={filters.status} onChange={handle} sx={{ minWidth: { md: 160 } }}>
          <MenuItem value="">All statuses</MenuItem>
          {USER_STATUSES.map((status) => <MenuItem key={status} value={status}>{status}</MenuItem>)}
        </TextField>
        <Button onClick={onReset} startIcon={<FilterAltOffOutlinedIcon />} sx={{ flexShrink: 0 }}>Clear</Button>
      </Stack>
    </Paper>
  )
}
