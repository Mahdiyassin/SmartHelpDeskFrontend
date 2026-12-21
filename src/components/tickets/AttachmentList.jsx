import { useState } from 'react'
import { Chip, Stack, Typography } from '@mui/material'
import AttachFileIcon from '@mui/icons-material/AttachFile'
import { downloadAttachment } from '../../services/ticketsService'
import { parseApiError } from '../../services/apiClient'
import { formatFileSize } from '../../services/format'
import useNotification from '../../context/useNotification'

/** Ticket files; clicking one downloads it (with the access token). */
export default function AttachmentList({ attachments }) {
  const { notify } = useNotification()
  const [busyId, setBusyId] = useState(null)

  if (!attachments.length) return <Typography variant="body2" color="text.secondary">No files.</Typography>

  const download = async (attachment) => {
    setBusyId(attachment.id)
    try {
      await downloadAttachment(attachment)
    } catch (err) {
      notify(parseApiError(err).message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {attachments.map((a) => (
        <Chip key={a.id} icon={<AttachFileIcon />} variant="outlined" clickable disabled={busyId === a.id}
          label={`${a.fileName} (${formatFileSize(a.sizeBytes)})`} onClick={() => download(a)} />
      ))}
    </Stack>
  )
}
