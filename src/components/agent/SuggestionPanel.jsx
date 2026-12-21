import { useState } from 'react'
import {
  Alert, Box, Button, Chip, IconButton, Link, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import RefreshIcon from '@mui/icons-material/Refresh'
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import ThumbDownOutlinedIcon from '@mui/icons-material/ThumbDownOutlined'
import ThumbUpIcon from '@mui/icons-material/ThumbUp'
import ThumbDownIcon from '@mui/icons-material/ThumbDown'
import { formatPercent } from '../../services/format'

/**
 * UC-07 Review AI suggestion: top articles with their scores and a draft reply.
 * "Use draft" copies it into the reply box (the agent edits and sends; the AI never sends).
 */
export default function SuggestionPanel({ suggestion, busy, onUseDraft, onRefresh, onRate }) {
  const [comment, setComment] = useState('')

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <AutoAwesomeOutlinedIcon color="primary" />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>AI suggestion</Typography>
          {suggestion && <Chip size="small" label={`model ${suggestion.modelVersion}`} variant="outlined" />}
        </Stack>
        <Tooltip title="Ask the AI again">
          <span><IconButton onClick={onRefresh} disabled={busy} aria-label="Refresh suggestion"><RefreshIcon /></IconButton></span>
        </Tooltip>
      </Stack>

      {!suggestion && <Typography color="text.secondary">No suggestion was generated for this ticket.</Typography>}

      {suggestion && !suggestion.hasSuggestion && (
        <Alert severity="info">No suggestion: no knowledge-base article matches this ticket. Write the reply from scratch.</Alert>
      )}

      {suggestion?.hasSuggestion && (
        <Stack spacing={1.5}>
          <Stack spacing={1}>
            {suggestion.items.map((item) => (
              <Box key={item.passageId} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Link href={item.sourceUrl} target="_blank" rel="noopener noreferrer" sx={{ fontWeight: 600 }}>
                    {item.rank}. {item.articleTitle}
                  </Link>
                  <Chip size="small" label={`score ${formatPercent(Number(item.score))}`} />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {item.passageText}
                </Typography>
              </Box>
            ))}
          </Stack>
          <Box>
            <Button variant="contained" onClick={() => onUseDraft(suggestion)} disabled={busy}>Use draft reply</Button>
          </Box>
        </Stack>
      )}

      {suggestion && (
        <Box sx={{ mt: 2, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>Was this suggestion useful?</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
            <Button size="small" variant={suggestion.feedback?.isUseful === true ? 'contained' : 'outlined'} color="success" disabled={busy}
              startIcon={suggestion.feedback?.isUseful === true ? <ThumbUpIcon /> : <ThumbUpOutlinedIcon />}
              onClick={() => onRate(true, comment)}>Useful</Button>
            <Button size="small" variant={suggestion.feedback?.isUseful === false ? 'contained' : 'outlined'} color="error" disabled={busy}
              startIcon={suggestion.feedback?.isUseful === false ? <ThumbDownIcon /> : <ThumbDownOutlinedIcon />}
              onClick={() => onRate(false, comment)}>Not useful</Button>
            <TextField size="small" placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} slotProps={{ htmlInput: { maxLength: 500 } }} sx={{ flex: 1 }} />
          </Stack>
          {suggestion.feedback && (
            <Typography variant="caption" color="text.secondary">Rated by {suggestion.feedback.agentName}{suggestion.feedback.comment ? `: "${suggestion.feedback.comment}"` : ''}</Typography>
          )}
        </Box>
      )}
    </Paper>
  )
}
