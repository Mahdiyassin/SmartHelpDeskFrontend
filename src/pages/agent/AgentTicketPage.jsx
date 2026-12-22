import { useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Paper, Stack, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import PageHeader from '../../components/common/PageHeader'
import PageLoader from '../../components/common/PageLoader'
import MessageThread from '../../components/tickets/MessageThread'
import AttachmentList from '../../components/tickets/AttachmentList'
import TicketHistory from '../../components/tickets/TicketHistory'
import TicketInfo from '../../components/tickets/TicketInfo'
import SuggestionPanel from '../../components/agent/SuggestionPanel'
import ReplyBox from '../../components/agent/ReplyBox'
import TicketActions from '../../components/agent/TicketActions'
import PredictionList from '../../components/agent/PredictionList'
import { buildDraft } from '../../components/agent/draftReply'
import useApiData from '../../hooks/useApiData'
import useAuth from '../../context/useAuth'
import useNotification from '../../context/useNotification'
import { agentService } from '../../services/ticketsService'
import { parseApiError } from '../../services/apiClient'
import { ROUTES } from '../../config/routes'
import { ADMIN_ROLES, hasAnyRole } from '../../config/roles'

/** UC-06 / UC-07 / UC-08: one ticket with the AI suggestion, the reply box and the staff actions. */
export default function AgentTicketPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { notify } = useNotification()
  const { data: ticket, loading, error, status, setData } = useApiData(agentService.getTicket, id)
  const [busy, setBusy] = useState(false)
  const [body, setBody] = useState('')
  const [citedPassageId, setCitedPassageId] = useState('')
  const [replyError, setReplyError] = useState(null)

  if (loading && !ticket) return <PageLoader />
  if (error && !ticket) {
    return (
      <>
        <Button component={RouterLink} to={ROUTES.queue} startIcon={<ArrowBackIcon />} sx={{ mb: 1 }}>Queue</Button>
        <Alert severity={status === 403 ? 'warning' : 'error'}>{error}</Alert>
      </>
    )
  }

  /** Runs an action; the response (updated ticket) replaces the page data. Returns true on success. */
  const run = async (action, success, apply = setData) => {
    setBusy(true)
    try {
      const result = await action()
      apply(result)
      if (success) notify(success)
      return true
    } catch (err) {
      notify(parseApiError(err).message, 'error')
      return false
    } finally {
      setBusy(false)
    }
  }

  const keepSuggestion = (updated) => setData({ ...updated, suggestion: updated.suggestion ?? ticket.suggestion })
  const setSuggestion = (suggestion) => setData({ ...ticket, suggestion })

  const sources = ticket.suggestion?.items ?? []

  const send = async () => {
    // UC-08 3a: empty reply is blocked
    if (!body.trim()) {
      setReplyError('The reply cannot be empty.')
      return
    }
    setReplyError(null)
    const ok = await run(
      () => agentService.reply(ticket.id, { body: body.trim(), citedPassageId: citedPassageId || null }),
      'Reply sent. The student was notified by email.',
      keepSuggestion,
    )
    if (ok) {
      setBody('')
      setCitedPassageId('')
    }
  }

  // The agent chooses which suggested article to draft from
  const applyDraft = (item) => {
    setBody(buildDraft(ticket.student.fullName, user?.fullName ?? '', item.passageText))
    setCitedPassageId(item.passageId)
    setReplyError(null)
    document.getElementById('field-reply')?.focus()
  }

  /**
   * After a category correction or a reassignment the ticket may leave the agent's team.
   * Then the agent can no longer work on it: go back to the queue and say where it went
   * (instead of staying on a page whose actions would all be refused).
   */
  const afterMove = (updated, success) => {
    const stillMine = hasAnyRole(user, ADMIN_ROLES) || updated.needsTriage
      || updated.team?.id === user?.teamId || updated.agent?.id === user?.id
    if (stillMine) {
      keepSuggestion(updated)
      notify(success)
    } else {
      notify(`Ticket #${updated.id} moved to ${updated.team?.name ?? 'another team'}.`)
      navigate(ROUTES.queue, { replace: true })
    }
  }

  const reassign = (input) => run(() => agentService.reassign(ticket.id, input), null, (u) => afterMove(u, 'Ticket reassigned.'))
  const correctCategory = (categoryId) =>
    run(() => agentService.correctCategory(ticket.id, categoryId), null, (u) => afterMove(u, 'Category corrected.'))

  return (
    <>
      <Button component={RouterLink} to={ROUTES.queue} startIcon={<ArrowBackIcon />} sx={{ mb: 1 }}>Queue</Button>
      <PageHeader title={`#${ticket.id} · ${ticket.subject}`} subtitle={`From ${ticket.student.fullName}`} />

      {ticket.needsTriage && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          This ticket needs triage: set the right category so it reaches the right team.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2}>
            <MessageThread ticket={ticket} viewer="staff" />
            {ticket.status !== 'Closed' && (
              <>
                {ticket.aiEnabled && (
                  <SuggestionPanel suggestion={ticket.suggestion} busy={busy} onUseDraft={applyDraft}
                    onRefresh={() => run(() => agentService.refreshSuggestion(ticket.id), 'New suggestion ready.', setSuggestion)}
                    onRate={(isUseful, comment) => run(() => agentService.rateSuggestion(ticket.id, ticket.suggestion.id, { isUseful, comment: comment || null }), 'Thanks for the rating.', setSuggestion)} />
                )}
                <ReplyBox body={body} onBodyChange={setBody} citedPassageId={citedPassageId} onCitedChange={setCitedPassageId}
                  sources={sources} busy={busy} error={replyError} onSend={send} />
              </>
            )}
            {ticket.status === 'Closed' && <Alert severity="info">This ticket is closed.</Alert>}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2}>
            <TicketInfo ticket={ticket} showStudent>
              <TicketActions ticket={ticket} currentUserId={user?.id} busy={busy}
                onClaim={() => run(() => agentService.claim(ticket.id), 'The ticket is assigned to you.', keepSuggestion)}
                onCategory={correctCategory}
                onUrgency={(urgencyId) => run(() => agentService.correctUrgency(ticket.id, urgencyId), 'Priority corrected.', keepSuggestion)}
                onReassign={reassign}
                onClose={() => run(() => agentService.close(ticket.id), 'Ticket closed.', keepSuggestion)} />
            </TicketInfo>
            {ticket.aiEnabled && (
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>AI classification</Typography>
                <PredictionList predictions={ticket.predictions} />
              </Paper>
            )}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Files</Typography>
              <AttachmentList attachments={ticket.attachments} />
            </Paper>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>History</Typography>
              <TicketHistory events={ticket.history} />
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </>
  )
}
