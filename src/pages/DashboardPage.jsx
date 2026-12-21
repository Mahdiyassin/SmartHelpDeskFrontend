import { Link as RouterLink } from 'react-router-dom'
import { Button, Card, CardActions, CardContent, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlined'
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined'
import PageHeader from '../components/common/PageHeader'
import useAuth from '../context/useAuth'
import { ROUTES } from '../config/routes'
import { ADMIN_ROLES, STAFF_ROLES, STUDENT_ROLES, hasAnyRole } from '../config/roles'

// Shortcut cards; "roles" limits a card to these roles (UC-01 step 4: the dashboard of the user's role)
const CARDS = [
  { roles: STUDENT_ROLES, title: 'New ticket', text: 'Describe your problem; it reaches the right support team automatically.', icon: AddCircleOutlineIcon, to: ROUTES.newTicket, action: 'Submit a ticket' },
  { roles: STUDENT_ROLES, title: 'My tickets', text: 'Follow the status of your tickets, read replies and mark them resolved.', icon: ConfirmationNumberOutlinedIcon, to: ROUTES.myTickets, action: 'Open my tickets' },
  { roles: STAFF_ROLES, title: 'Ticket queue', text: 'Your team\'s tickets sorted by priority and SLA deadline, with AI suggestions.', icon: InboxOutlinedIcon, to: ROUTES.queue, action: 'Open the queue' },
  { roles: STAFF_ROLES, title: 'Knowledge base', text: 'Official articles the AI cites in suggested answers.', icon: MenuBookOutlinedIcon, to: ROUTES.knowledgeBase, action: 'Open the knowledge base' },
  { roles: ADMIN_ROLES, title: 'Analytics', text: 'Ticket volume, response times, SLA breaches and AI model results.', icon: InsightsOutlinedIcon, to: ROUTES.analytics, action: 'View analytics' },
  { roles: ADMIN_ROLES, title: 'User management', text: 'Invite agents and admins, edit roles, activate, deactivate or unlock accounts.', icon: PeopleAltOutlinedIcon, to: ROUTES.users, action: 'Manage users' },
  { roles: ADMIN_ROLES, title: 'Master data', text: 'Teams, ticket categories, priorities and SLA policies.', icon: TuneOutlinedIcon, to: ROUTES.masterData, action: 'Open master data' },
  { title: 'My profile', text: 'See your account details and update your name.', icon: PersonOutlineIcon, to: ROUTES.profile, action: 'Open profile' },
]

/** Home page after sign in: shortcuts for the user's role. */
export default function DashboardPage() {
  const { user } = useAuth()
  const cards = CARDS.filter((card) => !card.roles || hasAnyRole(user, card.roles))

  return (
    <>
      <PageHeader title={`Welcome, ${user?.fullName}`} subtitle={`Signed in as ${user?.roles?.join(', ')}`} />
      <Grid container spacing={2}>
        {cards.map(({ title, text, icon: Icon, to, action }) => (
          <Grid key={title} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flex: 1 }}>
                <Icon color="primary" fontSize="large" />
                <Typography variant="h6" sx={{ mt: 1 }}>{title}</Typography>
                <Typography color="text.secondary">{text}</Typography>
              </CardContent>
              <CardActions sx={{ px: 2, pb: 2 }}>
                <Button component={RouterLink} to={to} variant="outlined">{action}</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
  )
}
