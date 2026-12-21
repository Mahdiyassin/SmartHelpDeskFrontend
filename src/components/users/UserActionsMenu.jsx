import { useState } from 'react'
import { IconButton, ListItemIcon, Menu, MenuItem, Tooltip } from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ForwardToInboxOutlinedIcon from '@mui/icons-material/ForwardToInboxOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'

/** Row actions; only the actions that make sense for the user's status are shown. */
export default function UserActionsMenu({ user, isSelf, onAction }) {
  const [anchor, setAnchor] = useState(null)

  const actions = [
    { key: 'edit', label: 'Edit', icon: <EditOutlinedIcon fontSize="small" />, show: true },
    { key: 'resend', label: 'Resend invitation', icon: <ForwardToInboxOutlinedIcon fontSize="small" />, show: user.status === 'Pending' },
    { key: 'unlock', label: 'Unlock', icon: <LockOpenOutlinedIcon fontSize="small" />, show: user.isLocked },
    { key: 'activate', label: 'Activate', icon: <CheckCircleOutlineIcon fontSize="small" />, show: !user.isActive },
    { key: 'deactivate', label: 'Deactivate', icon: <BlockOutlinedIcon fontSize="small" />, show: user.isActive && !isSelf },
    { key: 'delete', label: 'Delete', icon: <DeleteOutlineIcon fontSize="small" color="error" />, show: !isSelf, danger: true },
  ].filter((action) => action.show)

  const select = (key) => {
    setAnchor(null)
    onAction(key, user)
  }

  return (
    <>
      <Tooltip title="Actions">
        <IconButton onClick={(event) => setAnchor(event.currentTarget)} aria-label={`Actions for ${user.email}`}>
          <MoreVertIcon />
        </IconButton>
      </Tooltip>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {actions.map((action) => (
          <MenuItem key={action.key} onClick={() => select(action.key)} sx={action.danger ? { color: 'error.main' } : undefined}>
            <ListItemIcon>{action.icon}</ListItemIcon>
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
