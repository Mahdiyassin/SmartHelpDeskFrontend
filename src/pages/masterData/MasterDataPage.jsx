import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom'
import { Box, Tab, Tabs } from '@mui/material'
import PageHeader from '../../components/common/PageHeader'
import { ROUTES } from '../../config/routes'

const TABS = [
  { label: 'Teams', path: ROUTES.teams },
  { label: 'Categories', path: ROUTES.categories },
  { label: 'Priorities', path: ROUTES.priorities },
  { label: 'SLA policies', path: ROUTES.slaPolicies },
]

/** Master data (UC-11): one tab per resource; each tab is its own route. */
export default function MasterDataPage() {
  const { pathname } = useLocation()
  const current = TABS.find((tab) => pathname.startsWith(tab.path))?.path ?? false

  return (
    <>
      <PageHeader title="Master data" subtitle="Teams, ticket categories, priorities and SLA policies" />
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={current} variant="scrollable" allowScrollButtonsMobile>
          {TABS.map((tab) => <Tab key={tab.path} label={tab.label} value={tab.path} component={RouterLink} to={tab.path} />)}
        </Tabs>
      </Box>
      <Outlet />
    </>
  )
}
