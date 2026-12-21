import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppBar, Avatar, Box, Divider, IconButton, ListItemIcon, Menu, MenuItem, Toolbar, Tooltip, Typography } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import appConfig from '../../config/appConfig'
import { ROUTES } from '../../config/routes'
import useAuth from '../../context/useAuth'

const initials = (name) =>
  (name || '?').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')

/**
 * Top bar of every signed-in page: menu button (phones/tablets), app name and the account menu
 * (name, role, profile, sign out). drawerWidth: width of the side menu on desktop.
 */
export default function Header({ drawerWidth, onMenuClick }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuAnchor, setMenuAnchor] = useState(null)

  const close = () => setMenuAnchor(null)

  return (
    <AppBar component="header" position="fixed" color="inherit" elevation={0}
      sx={{ borderBottom: 1, borderColor: 'divider', width: { md: `calc(100% - ${drawerWidth}px)` }, ml: { md: `${drawerWidth}px` } }}>
      <Toolbar>
        <IconButton edge="start" onClick={onMenuClick} sx={{ mr: 1, display: { md: 'none' } }} aria-label="Open navigation menu">
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" component="p" noWrap sx={{ flexGrow: 1, minWidth: 0 }}>
          {/* Short name on phones */}
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{appConfig.appName}</Box>
          <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Smart Helpdesk</Box>
        </Typography>
        {appConfig.useMocks && (
          <Typography variant="caption" sx={{ mr: 1, px: 1, py: 0.25, borderRadius: 1, whiteSpace: 'nowrap', bgcolor: '#fff1dc', color: '#6b3a00', fontWeight: 600 }}>
            Demo data
          </Typography>
        )}
        <Tooltip title={user?.email ?? ''}>
          <IconButton onClick={(event) => setMenuAnchor(event.currentTarget)} aria-label={`${initials(user?.fullName)}: account menu for ${user?.fullName ?? 'user'}`}
            aria-haspopup="menu" aria-expanded={!!menuAnchor}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 15 }} aria-hidden="true">{initials(user?.fullName)}</Avatar>
          </IconButton>
        </Tooltip>
        <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <Box sx={{ px: 2, py: 1 }}>
            <Typography sx={{ fontWeight: 600 }}>{user?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">{user?.roles?.join(', ')}</Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => { close(); navigate(ROUTES.profile) }}>
            <ListItemIcon><PersonOutlineIcon fontSize="small" /></ListItemIcon>
            My profile
          </MenuItem>
          <MenuItem onClick={() => { close(); signOut(true) }}>
            <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
            Sign out
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  )
}
