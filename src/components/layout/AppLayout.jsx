import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Box, Divider, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined'
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import logo from '../../assets/logo.svg'
import Header from './Header'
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

// "Skip to main content": first element reached with Tab, visible only when focused
const skipLinkSx = {
  position: 'absolute', left: 8, top: -48, zIndex: 2000, px: 2, py: 1, borderRadius: 1,
  bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, textDecoration: 'none',
  '&:focus': { top: 8, outline: '3px solid', outlineColor: 'warning.main' },
}

/** Signed-in layout: skip link, Header, side menu (by role) and the page content. */
export default function AppLayout() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const items = NAV_ITEMS.filter((item) => !item.roles || hasAnyRole(user, item.roles))

  const drawer = (
    <Box>
      <Toolbar sx={{ gap: 1.5 }}>
        <img src={logo} alt="" width={32} height={32} />
        <Typography variant="subtitle1" component="p" noWrap sx={{ fontWeight: 700 }}>
          Smart Helpdesk
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1 }}>
        {items.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              component={NavLink}
              to={item.path}
              end={item.path === ROUTES.home}
              onClick={() => setMobileOpen(false)}
              sx={{ borderRadius: 2, mb: 0.5, '&.active': { bgcolor: 'primary.main', color: 'primary.contrastText', '& .MuiListItemIcon-root': { color: 'inherit' } } }}
            >
              <ListItemIcon sx={{ minWidth: 40 }} aria-hidden="true">{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="a" href="#main-content" sx={skipLinkSx}>Skip to main content</Box>

      <Header drawerWidth={DRAWER_WIDTH} onMenuClick={() => setMobileOpen(true)} />

      <Box component="nav" aria-label="Main menu" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" open
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}>
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" id="main-content" tabIndex={-1}
        sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, minWidth: 0, '&:focus': { outline: 'none' } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}
