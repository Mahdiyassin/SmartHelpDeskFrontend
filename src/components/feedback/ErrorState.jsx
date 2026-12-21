import { Alert, Button } from '@mui/material'

/** A request failed: the message and a "Try again" button. */
export default function ErrorState({ message, onRetry, sx }) {
  return (
    <Alert severity="error" sx={{ mb: 2, ...sx }}
      action={onRetry && <Button color="inherit" size="small" onClick={onRetry}>Try again</Button>}>
      {message}
    </Alert>
  )
}
