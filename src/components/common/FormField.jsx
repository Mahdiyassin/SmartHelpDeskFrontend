import { TextField } from '@mui/material'

/**
 * Labeled text field used by every form. Takes the props from useForm's field(name).
 * - required: "*" after the label (and aria-required)
 * - hint: help text shown when there is no error
 * - maxLength: character counter "12 / 150" in the hint
 * The error text replaces the hint and is linked to the input (aria-describedby, aria-invalid).
 */
export default function FormField({ hint, maxLength, error, helperText, value = '', slotProps, ...props }) {
  const counter = maxLength ? `${value.length} / ${maxLength}` : null
  const help = error ? helperText : [hint, counter].filter(Boolean).join(' · ') || ' '

  return (
    <TextField
      {...props}
      value={value}
      error={error}
      helperText={help}
      slotProps={{ ...slotProps, htmlInput: { maxLength: maxLength ? maxLength + 1 : undefined, ...slotProps?.htmlInput } }}
    />
  )
}
