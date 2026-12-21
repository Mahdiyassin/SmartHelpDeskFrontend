import { useEffect, useRef } from 'react'
import { Link as RouterLink, useLocation, useParams } from 'react-router-dom'
import { Alert, Box, Button, Divider, Paper, Stack, Typography } from '@mui/material'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import AddIcon from '@mui/icons-material/Add'
import StatusBadge from '../../components/tickets/StatusBadge'
import { PriorityChip } from '../../components/tickets/TicketChips'
import LoadingState from '../../components/feedback/LoadingState'
import ErrorState from '../../components/feedback/ErrorState'
import useApiData from '../../hooks/useApiData'
import ticketsService from '../../services/ticketsService'
import { formatDateTime } from '../../services/format'
import appConfig from '../../config/appConfig'
import { ROUTES, ticketPath } from '../../config/routes'

const noLoad = () => Promise.resolve(null)

/**
 * UC-02 step 6: confirmation after submitting a ticket. Shows the ticket number, where it was sent
 * (team, category, priority, UC-05) and the SLA deadline. Uses the ticket returned by the submit;
 * when the page is reloaded it loads the ticket again.
 */
export default function TicketSubmittedPage() {
  const { id } = useParams()
  const location = useLocation()
  const passed = location.state?.ticket
  const fromSubmit = passed && String(passed.id) === id
  const { data, loading, error, reload } = useApiData(fromSubmit ? noLoad : ticketsService.getMine, Number(id))
  const ticket = fromSubmit ? passed : data
  const headingRef = useRef(null)

  useEffect(() => {
    document.title = `Ticket submitted · ${appConfig.appName}`
  }, [])

  // The heading gets the focus so screen readers announce the confirmation
  useEffect(() => {
    if (ticket) headingRef.current?.focus()
  }, [ticket])

  if (!ticket && loading) return <LoadingState label="Loading your ticket…" rows={2} height={120} />
  if (!ticket) return <ErrorState message={error ?? 'Ticket not found.'} onRetry={reload} />

  const triage = ticket.needsTriage || !ticket.category

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 4 }, maxWidth: 680 }}>
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <TaskAltOutlinedIcon sx={{ fontSize: 56, color: 'success.main' }} aria-hidden="true" />
        <Box>
          <Typography component="h1" variant="h5" ref={headingRef} tabIndex={-1} sx={{ '&:focus': { outline: 'none' } }}>
            Ticket #{ticket.id} submitted
          </Typography>
          <Typography color="text.secondary">
            Keep this number for your records. You will get an email when an agent answers.
          </Typography>
        </Box>

        <Box component="dl" sx={{ m: 0, width: '100%', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '160px 1fr' }, rowGap: 1, columnGap: 2 }}>
          <Typography component="dt" color="text.secondary">Subject</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{ticket.subject}</Typography>
          <Typography component="dt" color="text.secondary">Status</Typography>
          <Box component="dd" sx={{ m: 0 }}><StatusBadge status={ticket.status} /></Box>
          <Typography component="dt" color="text.secondary">Sent to</Typography>
          <Typography component="dd" sx={{ m: 0 }}>
            {ticket.team?.name ?? 'General Support'}{ticket.category ? ` — ${ticket.category.name}` : ''}
          </Typography>
          <Typography component="dt" color="text.secondary">Priority</Typography>
          <Box component="dd" sx={{ m: 0 }}>{ticket.urgency ? <PriorityChip name={ticket.urgency.name} /> : '—'}</Box>
          {ticket.slaDueAt && (
            <>
              <Typography component="dt" color="text.secondary">Answer expected by</Typography>
              <Typography component="dd" sx={{ m: 0 }}>{formatDateTime(ticket.slaDueAt)}</Typography>
            </>
          )}
        </Box>

        {triage && (
          // UC-02 5a / UC-05 2a
          <Alert severity="info" sx={{ width: '100%' }}>
            Your ticket could not be classified automatically. A support agent will review it and send it to the right team.
          </Alert>
        )}

        <Divider flexItem />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Button variant="contained" component={RouterLink} to={ticketPath(ticket.id)}>View ticket</Button>
          <Button variant="outlined" component={RouterLink} to={ROUTES.newTicket} startIcon={<AddIcon />}>Submit another ticket</Button>
          <Button component={RouterLink} to={ROUTES.myTickets}>My tickets</Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
