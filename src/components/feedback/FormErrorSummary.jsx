import { useEffect, useRef } from 'react'
import { Alert, AlertTitle, Link } from '@mui/material'

/**
 * List of the form's field errors at the top of the form. It takes the focus when it appears
 * (screen readers read it) and each line is a link that moves the focus to the field.
 * labels: { fieldName: 'Label shown to the user' }
 */
export default function FormErrorSummary({ errors, labels, attempt }) {
  const ref = useRef(null)
  const entries = Object.entries(errors).filter(([name, message]) => message && labels[name])

  useEffect(() => {
    if (entries.length > 0) ref.current?.focus()
    // focus again after each failed submit (attempt changes)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

  if (entries.length === 0) return null

  const focusField = (event, name) => {
    event.preventDefault()
    document.getElementById(`field-${name}`)?.focus()
  }

  return (
    <Alert severity="error" ref={ref} tabIndex={-1} sx={{ '&:focus': { outline: '3px solid', outlineColor: 'error.main' } }}>
      <AlertTitle>Please correct {entries.length === 1 ? 'this field' : `these ${entries.length} fields`}</AlertTitle>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {entries.map(([name, message]) => (
          <li key={name}>
            <Link href={`#field-${name}`} color="inherit" onClick={(event) => focusField(event, name)}>
              {message}
            </Link>
          </li>
        ))}
      </ul>
    </Alert>
  )
}
