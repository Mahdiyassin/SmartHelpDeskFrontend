import { Chip } from '@mui/material'

const COLORS = { Active: 'success', Pending: 'info', Locked: 'warning', Inactive: 'default' }

/** Colored chip for the account status (Active, Pending, Locked, Inactive). */
export default function UserStatusChip({ status }) {
  return <Chip size="small" label={status} color={COLORS[status] ?? 'default'} variant={status === 'Inactive' ? 'outlined' : 'filled'} />
}
