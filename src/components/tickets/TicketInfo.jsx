import { Box, Divider, Paper, Stack, Typography } from '@mui/material'
import { PriorityChip, SlaChip } from './TicketChips'
import StatusBadge from './StatusBadge'
import { formatDateTime } from '../../services/format'

const Row = ({ label, children }) => (
  <Box>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
    <Box>{children}</Box>
  </Box>
)

/** Side panel with the ticket's key facts; "actions" adds staff controls below. */
export default function TicketInfo({ ticket, showStudent, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <StatusBadge status={ticket.status} />
          <SlaChip slaDueAt={ticket.slaDueAt} isOverdue={ticket.isOverdue} status={ticket.status} />
        </Stack>
        <Row label="Category">
          <Typography>{ticket.category?.name ?? 'Unclassified'}{ticket.needsTriage ? ' · needs triage' : ''}</Typography>
        </Row>
        <Row label="Priority"><PriorityChip name={ticket.urgency.name} /></Row>
        <Row label="Team"><Typography>{ticket.team?.name ?? '—'}</Typography></Row>
        <Row label="Assigned to"><Typography>{ticket.agent?.name ?? 'Not assigned yet'}</Typography></Row>
        {showStudent && (
          <Row label="Student">
            <Typography>{ticket.student.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">{ticket.student.email}{ticket.student.studentNumber ? ` · ${ticket.student.studentNumber}` : ''}</Typography>
          </Row>
        )}
        <Row label="Submitted"><Typography>{formatDateTime(ticket.createdAt)}</Typography></Row>
        {ticket.closedAt && <Row label="Closed"><Typography>{formatDateTime(ticket.closedAt)}</Typography></Row>}
        {children && <><Divider />{children}</>}
      </Stack>
    </Paper>
  )
}
