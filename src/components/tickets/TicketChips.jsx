import { Chip, Tooltip } from '@mui/material'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import { statusLabel } from '../../config/ticketOptions'
import { formatDateTime, relativeTime } from '../../services/format'

const STATUS_COLORS = { Open: 'info', InProgress: 'warning', Answered: 'success', Closed: 'default' }

/** Ticket status (Open, In progress, Answered, Closed). */
export function TicketStatusChip({ status, size = 'small' }) {
  return <Chip size={size} label={statusLabel(status)} color={STATUS_COLORS[status] ?? 'default'} variant={status === 'Closed' ? 'outlined' : 'filled'} />
}

const LEVEL_COLORS = { 1: 'default', 2: 'info', 3: 'warning', 4: 'error' }

/** Priority (urgency) with a color by level. */
export function PriorityChip({ name, level, size = 'small' }) {
  return <Chip size={size} label={name} color={LEVEL_COLORS[level] ?? 'error'} variant="outlined" />
}

/** SLA deadline: "due in 3 h" or, past due, a warning chip. */
export function SlaChip({ slaDueAt, isOverdue, status }) {
  if (!slaDueAt || status === 'Closed') return null
  return (
    <Tooltip title={`SLA deadline: ${formatDateTime(slaDueAt)}`}>
      <Chip size="small" variant="outlined" color={isOverdue ? 'error' : 'default'}
        icon={isOverdue ? <WarningAmberOutlinedIcon /> : <AccessTimeOutlinedIcon />}
        label={isOverdue ? `Overdue ${relativeTime(slaDueAt)}` : `Due ${relativeTime(slaDueAt)}`} />
    </Tooltip>
  )
}
