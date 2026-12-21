import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  AppBar, Avatar, Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText,
  Menu, MenuItem, Toolbar, Tooltip, Typography,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined'
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import logo from '../../assets/logo.svg'
import appConfig from '../../config/appConfig'
import { ROUTES } from '../../config/routes'
import { ADMIN_ROLES, STAFF_ROLES, STUDENT_ROLES, hasAnyRole } from '../../config/roles'
import useAuth from '../../context/useAuth'

const DRAWER_WIDTH = 240

// Side menu items; "roles" limits an item to these roles
const NAV_ITEMS = [
  { label: 'Dashboard', path: ROUTES.home, icon: <DashboardOutlinedIcon /> },
  { label: 'My tickets', path: ROUTES.myTickets, icon: <ConfirmationNumberOutlinedIcon />, roles: STUDENT_ROLES },
  { label: 'Ticket queue', path: ROUTES.queue, icon: <InboxOutlinedIcon />, roles: STAFF_ROLES },
  { label: 'Knowledge base', path: ROUTES.knowledgeBase, icon: <MenuBookOutlinedIcon />, roles: STAFF_ROLES },
  { label: 'Analytics', path: ROUTES.analytics, icon: <InsightsOutlinedIcon />, roles: ADMIN_ROLES },
  { label: 'Users', path: ROUTES.users, icon: <PeopleAltOutlinedIcon />, roles: ADMIN_ROLES },
  { label: 'Master data', path: ROUTES.masterData, icon: <TuneOutlinedIcon />, roles: ADMIN_ROLES },
  { label: 'My profile', path: ROUTES.profile, icon: <PersonOutlineIcon /> },
]

const initials = (name) =>
  (name || '?').split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')

/** Signed-in layout: top bar, side menu (by role) and the page content. */
export default function AppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState(null)

  const items = NAV_ITEMS.filter((item) => !item.roles || hasAnyRole(user, item.roles))

  const handleSignOut = () => {
    setMenuAnchor(null)
    signOut(true)
  }

  const drawer = (
    <Box>
      <Toolbar sx={{ gap: 1.5 }}>
        <img src={logo} alt="" width={32} height={32} />
        <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
          Smart Helpdesk
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1 }}>
        {items.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            end={item.path === ROUTES.home}
            onClick={() => setMobileOpen(false)}
            sx={{ borderRadius: 2, mb: 0.5, '&.active': { bgcolor: 'primary.main', color: 'primary.contrastText', '& .MuiListItemIcon-root': { color: 'inherit' } } }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" color="inherit" elevation={0}
        sx={{ borderBottom: 1, borderColor: 'divider', width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, ml: { md: `${DRAWER_WIDTH}px` } }}>
        <Toolbar>
          <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ mr: 1, display: { md: 'none' } }} aria-label="Open menu">
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            {appConfig.appName}
          </Typography>
          <Tooltip title={user?.email ?? ''}>
            <IconButton onClick={(event) => setMenuAnchor(event.currentTarget)} aria-label="Account menu">
              <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 15 }}>{initials(user?.fullName)}</Avatar>
            </IconButton>
          </Tooltip>
          <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={() => setMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>{user?.fullName}</Typography>
              <Typography variant="body2" color="text.secondary">{user?.roles?.join(', ')}</Typography>
            </Box>
            <Divider />
            <MenuItem onClick={() => { setMenuAnchor(null); navigate(ROUTES.profile) }}>
              <ListItemIcon><PersonOutlineIcon fontSize="small" /></ListItemIcon>
              My profile
            </MenuItem>
            <MenuItem onClick={handleSignOut}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              Sign out
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" open
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}>
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}
