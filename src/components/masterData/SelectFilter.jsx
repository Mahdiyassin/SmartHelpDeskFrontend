import { MenuItem, TextField } from '@mui/material'

/** Dropdown filter with an "All" option. options: [{ id, name }]. */
export default function SelectFilter({ label, value, options, onChange, allLabel = 'All' }) {
  return (
    <TextField size="small" select label={label} value={value} onChange={(event) => onChange(event.target.value)} sx={{ minWidth: { md: 180 } }}>
      <MenuItem value="">{allLabel}</MenuItem>
      {options.map((option) => <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>)}
    </TextField>
  )
}
