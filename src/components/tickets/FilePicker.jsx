import { useRef } from 'react'
import { Button, Chip, Stack, Typography } from '@mui/material'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import { ACCEPTED_FILES, MAX_FILE_MB, MAX_FILES } from '../../config/ticketOptions'
import { formatFileSize } from '../../services/format'

/** Choose files (types and size checked here and again by the backend). */
export default function FilePicker({ files, onChange, error, maxFiles = MAX_FILES, disabled }) {
  const inputRef = useRef(null)

  const add = (event) => {
    const picked = Array.from(event.target.files ?? [])
    event.target.value = ''
    onChange([...files, ...picked].slice(0, maxFiles))
  }

  const tooBig = files.filter((f) => f.size > MAX_FILE_MB * 1024 * 1024)

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="outlined" startIcon={<AttachFileIcon />} onClick={() => inputRef.current?.click()} disabled={disabled || files.length >= maxFiles}>
          Attach files
        </Button>
        <Typography variant="caption" color="text.secondary">
          Up to {maxFiles} files, {MAX_FILE_MB} MB each ({ACCEPTED_FILES.replaceAll(',', ', ')})
        </Typography>
        <input ref={inputRef} type="file" hidden multiple accept={ACCEPTED_FILES} onChange={add} />
      </Stack>
      {files.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {files.map((file, index) => (
            <Chip key={`${file.name}-${index}`} label={`${file.name} (${formatFileSize(file.size)})`}
              color={file.size > MAX_FILE_MB * 1024 * 1024 ? 'error' : 'default'}
              onDelete={disabled ? undefined : () => onChange(files.filter((_, i) => i !== index))} />
          ))}
        </Stack>
      )}
      {tooBig.length > 0 && <Typography variant="caption" color="error">Files larger than {MAX_FILE_MB} MB will be refused.</Typography>}
      {error && <Typography variant="caption" color="error">{error}</Typography>}
    </Stack>
  )
}
