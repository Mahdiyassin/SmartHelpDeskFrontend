import { useEffect, useState } from 'react'
import { InputAdornment, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'

/** Search box that reports the value after the user stops typing (400 ms). */
export default function SearchField({ value, onChange, label = 'Search by name' }) {
  const [text, setText] = useState(value)

  useEffect(() => {
    if (text === value) return undefined
    const timer = setTimeout(() => onChange(text), 400)
    return () => clearTimeout(timer)
  }, [text, value, onChange])

  return (
    <TextField size="small" label={label} value={text} onChange={(event) => setText(event.target.value)} sx={{ maxWidth: { md: 280 } }}
      slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }} />
  )
}
