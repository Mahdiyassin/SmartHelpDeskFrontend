import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import SendIcon from '@mui/icons-material/Send'

/** UC-08 Edit and send reply: the reply text and the cited source (kept from the suggestion or chosen). */
export default function ReplyBox({ body, onBodyChange, citedPassageId, onCitedChange, sources, busy, error, onSend }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>Reply to the student</Typography>
      <Stack spacing={1.5}>
        <TextField multiline minRows={6} placeholder="Write the reply…" value={body} onChange={(e) => onBodyChange(e.target.value)}
          error={!!error} helperText={error || ' '} disabled={busy} />
        <TextField select label="Cited source" value={citedPassageId} onChange={(e) => onCitedChange(e.target.value)} disabled={busy}
          helperText="Shown to the student under the reply">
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
