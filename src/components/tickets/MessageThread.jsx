import { Avatar, Box, Link, Paper, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import { formatDateTime } from '../../services/format'
import { visuallyHidden } from '../../styles/a11y'

const initials = (name) => (name || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')

/**
 * The ticket conversation: the description first, then the messages.
 * The viewer's own side (student or support) is on the right.
 */
export default function MessageThread({ ticket, viewer }) {
  const items = [
    { id: 'description', senderName: ticket.student.fullName, isFromStudent: true, body: ticket.description, createdAt: ticket.createdAt, title: ticket.subject },
    ...ticket.messages,
  ]

  return (
    <Stack spacing={2}>
      {items.map((message) => {
        const mine = viewer === 'student' ? message.isFromStudent : !message.isFromStudent
        return (
          <Stack key={message.id} direction={mine ? 'row-reverse' : 'row'} spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <Avatar aria-hidden="true" sx={{ width: 34, height: 34, fontSize: 14, bgcolor: message.isFromStudent ? 'secondary.main' : 'primary.main' }}>
              {initials(message.senderName)}
            </Avatar>
            <Paper variant="outlined" sx={{ p: 2, minWidth: 0, overflowWrap: 'anywhere', maxWidth: { xs: 'calc(100% - 46px)', md: '78%' }, bgcolor: mine ? (theme) => alpha(theme.palette.primary.main, 0.06) : 'background.paper', borderColor: mine ? 'primary.light' : 'divider' }}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ justifyContent: 'space-between', flexWrap: 'wrap', mb: 0.5 }}>
                <Typography variant="subtitle2">{message.senderName}{message.isFromStudent ? '' : ' · Support'}</Typography>
                <Typography variant="caption" color="text.secondary">{formatDateTime(message.createdAt)}</Typography>
              </Stack>
              {message.title && <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{message.title}</Typography>}
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{message.body}</Typography>
              {message.citedSource && (
                <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                    <MenuBookOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>Internal source (staff only)</Typography>
                  </Stack>
                  <Link href={message.citedSource.sourceUrl} target="_blank" rel="noopener noreferrer" sx={{ fontWeight: 600 }}>
                    {message.citedSource.articleTitle}
                    <Box component="span" sx={visuallyHidden}> (opens in a new tab)</Box>
                  </Link>
                </Box>
              )}
            </Paper>
          </Stack>
        )
      })}
    </Stack>
  )
}
