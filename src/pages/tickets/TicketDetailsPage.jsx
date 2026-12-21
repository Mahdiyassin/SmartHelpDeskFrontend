import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import PageHeader from '../../components/common/PageHeader'
import PageLoader from '../../components/common/PageLoader'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import MessageThread from '../../components/tickets/MessageThread'
import AttachmentList from '../../components/tickets/AttachmentList'
import FilePicker from '../../components/tickets/FilePicker'
import TicketHistory from '../../components/tickets/TicketHistory'
import TicketInfo from '../../components/tickets/TicketInfo'
import useApiData from '../../hooks/useApiData'
import useNotification from '../../context/useNotification'
import ticketsService from '../../services/ticketsService'
import { parseApiError } from '../../services/apiClient'
import { ROUTES } from '../../config/routes'

/** UC-03 details and UC-04 Read and reply: the conversation, mark resolved or send a follow-up. */
export default function TicketDetailsPage() {
  const { id } = useParams()
  const { notify } = useNotification()
  const { data: ticket, loading, error, setData } = useApiData(ticketsService.getMine, id)
  const [reply, setReply] = useState('')
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [confirmResolve, setConfirmResolve] = useState(false)

  if (loading && !ticket) return <PageLoader />
  if (error && !ticket) return <Alert severity="error">{error}</Alert>

  const closed = ticket.status === 'Closed'

  const run = async (action, success) => {
    setBusy(true)
    try {
      const updated = await action()
      setData(updated)
      if (success) notify(success)
      return true
    } catch (err) {
      notify(parseApiError(err).message, 'error')
      return false
    } finally {
      setBusy(false)
    }
  }

  const sendFollowUp = async () => {
    if (!reply.trim() && files.length === 0) return
    if (reply.trim() && !(await run(() => ticketsService.addMessage(ticket.id, reply.trim()), 'Message sent.'))) return
    if (files.length && !(await run(() => ticketsService.addAttachments(ticket.id, files), 'Files added.'))) return
    setReply('')
    setFiles([])
  }

  const resolve = async () => {
    await run(() => ticketsService.resolve(ticket.id), 'Thank you! The ticket is closed.')
    setConfirmResolve(false)
  }

  return (
    <>
      <Button component={RouterLink} to={ROUTES.myTickets} startIcon={<ArrowBackIcon />} sx={{ mb: 1 }}>My tickets</Button>
      <PageHeader title={`#${ticket.id} · ${ticket.subject}`}
        actions={!closed && (
          <Button variant="contained" color="success" startIcon={<CheckCircleOutlinedIcon />} onClick={() => setConfirmResolve(true)} disabled={busy}>
            My issue is resolved
          </Button>
        )} />

      {ticket.status === 'Answered' && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Support answered your ticket. If this solves it, mark it as resolved; otherwise send a follow-up below.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2}>
            <MessageThread ticket={ticket} viewer="student" />

            {!closed ? (
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Send a follow-up</Typography>
                <Stack spacing={1.5}>
                  <TextField id="follow-up-message" label="Your message" multiline minRows={3} value={reply} onChange={(e) => setReply(e.target.value)} disabled={busy}
                    helperText="Add details or say what did not work. You can also attach files." />
                  <FilePicker files={files} onChange={setFiles} disabled={busy} maxFiles={Math.max(0, 5 - ticket.attachments.length)} />
                  <Box>
                    <Button variant="contained" onClick={sendFollowUp} disabled={busy || (!reply.trim() && files.length === 0)}>
                      {busy ? 'Sending…' : 'Send'}
                    </Button>
                  </Box>
                </Stack>
              </Paper>
            ) : (
              <Alert severity="info">This ticket is closed. Submit a new ticket if you need more help.</Alert>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={2}>
            <TicketInfo ticket={ticket} />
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

      <ConfirmDialog open={confirmResolve} title="Mark as resolved" confirmText="Yes, it's resolved" confirmColor="success"
        message="The ticket will be closed. You can always submit a new ticket later." loading={busy}
        onConfirm={resolve} onClose={() => setConfirmResolve(false)} />
    </>
  )
}
