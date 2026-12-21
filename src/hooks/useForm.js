import { useState } from 'react'
import { parseApiError } from '../services/apiClient'

/**
 * Small form helper: values, field errors, a general error and the submit state.
 * validate(values) returns { field: message }; submit(values) calls the API.
 * Backend validation errors (400) are shown under the matching fields.
 */
export default function useForm(initialValues, { validate, submit }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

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
      setErrors(clientErrors)
      return
    }

    setSubmitting(true)
    try {
      await submit(values)
    } catch (error) {
      const apiError = parseApiError(error)
      setErrors(apiError.fieldErrors)
      setFormError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Props for a TextField bound to "name"
  const field = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: handleChange,
    error: !!errors[name],
    helperText: errors[name] || ' ',
  })

  return { values, setValues, errors, formError, setFormError, submitting, handleSubmit, field }
}
