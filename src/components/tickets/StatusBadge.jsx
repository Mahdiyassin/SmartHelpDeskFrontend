import { Chip } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined'
import MarkChatReadOutlinedIcon from '@mui/icons-material/MarkChatReadOutlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import { statusLabel } from '../../config/ticketOptions'

// Icon + text for every status, so the status is never shown by color alone.
// Text/background pairs have a contrast ratio of at least 7:1.
const STATUS_STYLES = {
  Open: { icon: InboxOutlinedIcon, color: '#0d3c78', bgcolor: '#e3f0fd' },
  InProgress: { icon: HourglassTopOutlinedIcon, color: '#6b3a00', bgcolor: '#fff1dc' },
  Answered: { icon: MarkChatReadOutlinedIcon, color: '#1b4d1e', bgcolor: '#e4f3e5' },
  Closed: { icon: CheckCircleOutlinedIcon, color: '#37474f', bgcolor: '#eceff1' },
}

/** Ticket status badge: Open, In progress, Answered, Closed. */
export default function StatusBadge({ status, size = 'small' }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Closed
  const Icon = style.icon

  return (
    <Chip
      size={size}
      icon={<Icon aria-hidden="true" />}
      label={statusLabel(status)}
      sx={{ color: style.color, bgcolor: style.bgcolor, fontWeight: 600, '& .MuiChip-icon': { color: style.color } }}
    />
  )
}
