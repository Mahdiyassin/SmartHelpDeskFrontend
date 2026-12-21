import { Button, CircularProgress } from '@mui/material'

/** Full-width submit button with a spinner while the request runs. */
export default function SubmitButton({ loading, children, ...props }) {
  return (
    <Button type="submit" variant="contained" size="large" fullWidth disabled={loading}
      startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null} {...props}>
      {children}
    </Button>
  )
}
