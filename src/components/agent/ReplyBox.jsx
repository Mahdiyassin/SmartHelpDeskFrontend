import { useEffect } from 'react'
import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'

/** UC-08 Edit and send reply: the reply text and the cited source (kept from the suggestion or chosen). */
export default function ReplyBox({ body, onBodyChange, citedPassageId, onCitedChange, sources, busy, error, onSend }) {
  // UC-08 3a: when sending is blocked, the focus goes back to the reply with its error
  useEffect(() => {
    if (error) document.getElementById('field-reply')?.focus()
  }, [error])

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Reply to the student</Typography>
      <Stack spacing={1.5}>
        <TextField id="field-reply" label="Reply" required multiline minRows={6} value={body} onChange={(e) => onBodyChange(e.target.value)}
          error={!!error} helperText={error || 'The student receives this text only.'} disabled={busy} />
        <TextField select label="Internal source (optional)" value={citedPassageId} onChange={(e) => onCitedChange(e.target.value)} disabled={busy}
          helperText="Recorded for agents and admins only; never shown to the student">
          <MenuItem value="">No source</MenuItem>
          {sources.map((s) => <MenuItem key={s.passageId} value={s.passageId}>{s.articleTitle}</MenuItem>)}
        </TextField>
        <Box>
          <Button variant="contained" startIcon={<SendIcon />} onClick={onSend} disabled={busy}>{busy ? 'Sending…' : 'Send reply'}</Button>
        </Box>
      </Stack>
    </Paper>
  )
}
