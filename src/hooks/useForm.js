import { useState } from 'react'
import { parseApiError } from '../services/apiClient'

/**
 * Small form helper: values, field errors, a general error and the submit state.
 * validate(values) returns { field: message }; submit(values) calls the API.
 * Backend validation errors (400) are shown under the matching fields.
 * After a failed submit the first invalid field gets the focus, unless the page shows a
 * FormErrorSummary (errorSummary: true), which takes the focus itself.
 * Each field gets the id "field-{name}" (used by labels, the summary links and the focus).
 */
export default function useForm(initialValues, { validate, submit, errorSummary = false }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  // Number of failed submits: lets the error summary take the focus again each time
  const [attempt, setAttempt] = useState(0)

  const showErrors = (fieldErrors) => {
    setErrors(fieldErrors)
    setAttempt((n) => n + 1)
    const first = Object.keys(fieldErrors).find((name) => fieldErrors[name])
    if (first && !errorSummary) setTimeout(() => document.getElementById(`field-${first}`)?.focus(), 0)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event?.preventDefault()
    setFormError(null)

    const clientErrors = validate ? validate(values) : {}
    if (Object.values(clientErrors).some(Boolean)) {
      showErrors(clientErrors)
      return
    }

    setSubmitting(true)
    try {
      await submit(values)
    } catch (error) {
      const apiError = parseApiError(error)
      showErrors(apiError.fieldErrors)
      setFormError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Props for a TextField bound to "name"
  const field = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name] ?? '',
    onChange: handleChange,
    error: !!errors[name],
    helperText: errors[name] || ' ',
  })

  return { values, setValues, errors, formError, setFormError, submitting, attempt, handleSubmit, field }
}
