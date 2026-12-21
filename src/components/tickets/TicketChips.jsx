import { Chip, Tooltip } from '@mui/material'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import { formatDateTime, relativeTime } from '../../services/format'

// The ticket status badge is StatusBadge.jsx

const LEVEL_COLORS = { 1: 'default', 2: 'info', 3: 'warning', 4: 'error' }

/** Priority (urgency) with a color by level. */
export function PriorityChip({ name, level, size = 'small' }) {
  return <Chip size={size} label={name} aria-label={`Priority: ${name}`} color={LEVEL_COLORS[level] ?? 'default'} variant="outlined" />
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
