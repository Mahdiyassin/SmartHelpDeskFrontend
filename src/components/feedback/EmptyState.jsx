import { Box, Typography } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'

/** Shown when a list has nothing to show: icon, title, short text and an optional action (link or button). */
export default function EmptyState({ icon: Icon = InboxOutlinedIcon, title, text, action }) {
  return (
    <Box role="status" sx={{ py: 6, px: 2, textAlign: 'center' }}>
      <Icon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} aria-hidden="true" />
      <Typography component="h2" variant="h6">{title}</Typography>
      {text && <Typography color="text.secondary" sx={{ mb: action ? 2 : 0 }}>{text}</Typography>}
      {action}
    </Box>
  )
}
