import { Box, Stack, Typography } from '@mui/material'
import { EVENT_LABELS, statusLabel } from '../../config/ticketOptions'
import { formatDateTime } from '../../services/format'

const describe = (event) => {
  const fmt = (v) => (event.eventType === 'StatusChange' ? statusLabel(v) : v)
  if (event.oldValue && event.newValue) return `${fmt(event.oldValue)} → ${fmt(event.newValue)}`
  return fmt(event.newValue ?? event.oldValue ?? '')
}

/** Ticket history (UC-03 step 4): who did what and when. */
export default function TicketHistory({ events }) {
  return (
    <Stack spacing={0}>
      {events.map((event, index) => (
        <Stack key={event.id} direction="row" spacing={1.5}>
          <Stack sx={{ alignItems: 'center' }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.main', mt: 0.75 }} />
            {index < events.length - 1 && <Box sx={{ width: 2, flex: 1, bgcolor: 'divider', my: 0.5 }} />}
          </Stack>
          <Box sx={{ pb: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{EVENT_LABELS[event.eventType] ?? event.eventType}</Typography>
            <Typography variant="body2">{describe(event)}</Typography>
            <Typography variant="caption" color="text.secondary">
              {formatDateTime(event.createdAt)}{event.actorName ? ` · ${event.actorName}` : ' · System'}
            </Typography>
          </Box>
        </Stack>
      ))}
    </Stack>
  )
}
