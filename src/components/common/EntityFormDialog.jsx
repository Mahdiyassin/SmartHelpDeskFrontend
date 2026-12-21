import { useEffect } from 'react'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem, Stack, Switch, TextField,
} from '@mui/material'
import useForm from '../../hooks/useForm'

/**
 * Create / edit dialog built from a list of fields:
 * { name, label, type: 'text' | 'email' | 'number' | 'textarea' | 'select' | 'switch', options?: [{ id, name }], validate?(value, values) }
 * initialValues fills the form when the dialog opens; onSubmit(values) saves (throws on API errors).
 */
export default function EntityFormDialog({ open, title, fields, initialValues, submitText = 'Save', onSubmit, onClose }) {
  const { values, setValues, setFormError, formError, submitting, handleSubmit, field } = useForm(initialValues, {
    validate: (v) => Object.fromEntries(fields.map((f) => [f.name, f.validate ? f.validate(v[f.name], v) : undefined])),
    submit: onSubmit,
  })

  // Reset the form each time the dialog opens
  useEffect(() => {
    if (open) {
      setValues(initialValues)
      setFormError(null)
    }
  }, [open, initialValues, setValues, setFormError])

  const renderField = (f, index) => {
    if (f.type === 'switch') {
      return (
        <FormControlLabel key={f.name} label={f.label}
          control={<Switch checked={!!values[f.name]} onChange={(event) => setValues((current) => ({ ...current, [f.name]: event.target.checked }))} />} />
      )
    }

    const common = { label: f.label, autoFocus: index === 0, ...field(f.name) }

    if (f.type === 'select') {
      return (
        <TextField key={f.name} select {...common}>
          {(f.options ?? []).map((option) => <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>)}
        </TextField>
      )
    }

    return (
      <TextField key={f.name} {...common}
        type={f.type === 'textarea' ? 'text' : (f.type ?? 'text')}
        multiline={f.type === 'textarea'} minRows={f.type === 'textarea' ? 2 : undefined}
        slotProps={f.type === 'number' ? { htmlInput: { min: f.min, max: f.max } } : undefined} />
    )
  }

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            {fields.map(renderField)}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>{submitting ? 'Saving…' : submitText}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
