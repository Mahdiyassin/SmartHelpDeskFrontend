import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material'
import PageHeader from '../../components/common/PageHeader'
import FormField from '../../components/common/FormField'
import FormErrorSummary from '../../components/feedback/FormErrorSummary'
import FilePicker from '../../components/tickets/FilePicker'
import useForm from '../../hooks/useForm'
import ticketsService from '../../services/ticketsService'
import { maxLength, required } from '../../services/validators'
import { ROUTES, ticketSubmittedPath } from '../../config/routes'

const SUBJECT_MAX = 150
const DESCRIPTION_MAX = 5000
const LABELS = { subject: 'Subject', description: 'Description' }

/**
 * UC-02 Submit ticket: subject, description and optional files.
 * Empty required fields (3a) are listed in an error summary and marked on the fields;
 * after saving, the student reaches the confirmation page with the ticket number (step 6).
 */
export default function NewTicketPage() {
  const navigate = useNavigate()
  const [files, setFiles] = useState([])

  const { errors, formError, submitting, attempt, handleSubmit, field } = useForm(
    { subject: '', description: '' },
    {
      errorSummary: true,
      validate: (v) => ({
        subject: required(v.subject, 'Subject') || maxLength(v.subject, SUBJECT_MAX, 'Subject'),
        description: required(v.description, 'Description') || maxLength(v.description, DESCRIPTION_MAX, 'Description'),
      }),
      submit: async (v) => {
        const ticket = await ticketsService.create({ subject: v.subject.trim(), description: v.description.trim(), files })
        navigate(ticketSubmittedPath(ticket.id), { replace: true, state: { ticket } })
      },
    },
  )

  return (
    <>
      <PageHeader title="New ticket" subtitle="Describe your problem; it is sent to the right support team automatically" />
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, maxWidth: 760 }}>
        <Box component="form" onSubmit={handleSubmit} noValidate aria-describedby="new-ticket-required-note" aria-busy={submitting}>
          <Stack spacing={1}>
            <Typography id="new-ticket-required-note" variant="body2" color="text.secondary">Fields marked * are required.</Typography>
            <FormErrorSummary errors={errors} labels={LABELS} attempt={attempt} />
            {formError && <Alert severity="error">{formError}</Alert>}
            <FormField label="Subject" required autoFocus maxLength={SUBJECT_MAX} disabled={submitting}
              hint="A short title, e.g. “Cannot sign in to the learning portal”" {...field('subject')} />
            <FormField label="Description" required multiline minRows={6} maxLength={DESCRIPTION_MAX} disabled={submitting}
              hint="What happened? What did you try? Include course codes, error messages or dates if relevant." {...field('description')} />
            <FilePicker files={files} onChange={setFiles} disabled={submitting} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ pt: 2 }}>
              <Button type="submit" variant="contained" size="large" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit ticket'}</Button>
              <Button size="large" onClick={() => navigate(ROUTES.myTickets)} disabled={submitting}>Cancel</Button>
            </Stack>
          </Stack>
        </Box>
      </Paper>
    </>
  )
}
