import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Paper, Stack, TextField } from '@mui/material'
import PageHeader from '../../components/common/PageHeader'
import FilePicker from '../../components/tickets/FilePicker'
import useForm from '../../hooks/useForm'
import useNotification from '../../context/useNotification'
import ticketsService from '../../services/ticketsService'
import { maxLength, required } from '../../services/validators'
import { ROUTES, ticketPath } from '../../config/routes'

/** UC-02 Submit ticket: subject, description and optional files; the ticket is classified at once. */
export default function NewTicketPage() {
  const navigate = useNavigate()
  const { notify } = useNotification()
  const [files, setFiles] = useState([])

  const { formError, submitting, handleSubmit, field } = useForm(
    { subject: '', description: '' },
    {
      validate: (v) => ({
        subject: required(v.subject, 'Subject') || maxLength(v.subject, 150, 'Subject'),
        description: required(v.description, 'Description') || maxLength(v.description, 5000, 'Description'),
      }),
      submit: async (v) => {
        const ticket = await ticketsService.create({ subject: v.subject.trim(), description: v.description.trim(), files })
        notify(`Ticket #${ticket.id} submitted. We will answer you soon.`)
        navigate(ticketPath(ticket.id), { replace: true })
      },
    },
  )

  return (
    <>
      <PageHeader title="New ticket" subtitle="Describe your problem; it is sent to the right support team automatically" />
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 760 }}>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={1}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Subject" autoFocus {...field('subject')} />
            <TextField label="Description" multiline minRows={6} {...field('description')}
              placeholder="What happened? What did you try? Include course codes, error messages or dates if relevant." />
            <FilePicker files={files} onChange={setFiles} disabled={submitting} />
            <Stack direction="row" spacing={1} sx={{ pt: 2 }}>
              <Button type="submit" variant="contained" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit ticket'}</Button>
              <Button onClick={() => navigate(ROUTES.myTickets)} disabled={submitting}>Cancel</Button>
            </Stack>
          </Stack>
        </Box>
      </Paper>
    </>
  )
}
