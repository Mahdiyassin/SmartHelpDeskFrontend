import { useCallback, useMemo, useState } from 'react'
import { Alert, Snackbar } from '@mui/material'
import { NotificationContext } from './NotificationContext'

/** Global snackbar for success / error messages. */
export default function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null)

  const notify = useCallback((message, severity = 'success') => {
    setNotification({ message, severity, key: Date.now() })
  }, [])

  const handleClose = (_, reason) => {
    if (reason !== 'clickaway') setNotification(null)
  }

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Snackbar
        key={notification?.key}
        open={!!notification}
        autoHideDuration={5000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {notification ? (
          <Alert onClose={handleClose} severity={notification.severity} variant="filled" sx={{ width: '100%' }}>
            {notification.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </NotificationContext.Provider>
  )
}
