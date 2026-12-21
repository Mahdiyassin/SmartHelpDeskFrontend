import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Button, Chip, FormControlLabel, LinearProgress, Link, Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer,
  TableHead, TablePagination, TableRow, Typography, useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import TicketCard from '../../components/tickets/TicketCard'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import LoadingState from '../../components/feedback/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import SearchField from '../../components/masterData/SearchField'
import SelectFilter from '../../components/masterData/SelectFilter'
import { PriorityChip, SlaChip } from '../../components/tickets/TicketChips'
import StatusBadge from '../../components/tickets/StatusBadge'
import useApiData from '../../hooks/useApiData'
import useLookup from '../../hooks/useLookup'
import useAuth from '../../context/useAuth'
import { agentService } from '../../services/ticketsService'
import { categoriesService, prioritiesService, teamsService } from '../../services/masterDataServices'
import { formatDateTime } from '../../services/format'
import { queueTicketPath } from '../../config/routes'
import { ADMIN_ROLES, hasAnyRole } from '../../config/roles'
import { TICKET_STATUSES } from '../../config/ticketOptions'

const EMPTY = { search: '', status: '', categoryId: '', urgencyId: '', teamId: '', assignedToMe: false, unassigned: false, needsTriage: false, includeClosed: false }

/** UC-06 View ticket queue: the team's tickets, most urgent and soonest SLA first. */
export default function QueuePage() {
  const navigate = useNavigate()
  const theme = useTheme()
  const compact = useMediaQuery(theme.breakpoints.down('md'))
  const { user } = useAuth()
  const isAdmin = hasAnyRole(user, ADMIN_ROLES)
  const categories = useLookup(categoriesService)
  const priorities = useLookup(prioritiesService)
  const teams = useLookup(teamsService)
  const [filters, setFilters] = useState(EMPTY)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)

  const { data, loading, error, reload } = useApiData(agentService.queue, { ...filters, page: page + 1, pageSize }, { items: [], totalCount: 0 })
  const set = (key) => (value) => { setFilters((f) => ({ ...f, [key]: value })); setPage(0) }
  const toggle = (key) => (event) => set(key)(event.target.checked)
  const filtering = JSON.stringify(filters) !== JSON.stringify(EMPTY)
  const firstLoad = loading && data.items.length === 0

  return (
    <>
      <PageHeader title="Ticket queue" subtitle={isAdmin ? 'All teams (filter by team below)' : 'Your team\'s tickets, sorted by priority and SLA deadline'} />

      <Paper variant="outlined" component="search" sx={{ p: 2, mb: 2 }} aria-label="Filter the queue">
        <Stack spacing={1.5}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <SearchField value={filters.search} onChange={set('search')} label="Number, subject or student" />
            <SelectFilter label="Status" value={filters.status} options={TICKET_STATUSES} onChange={set('status')} allLabel="All open" />
            <SelectFilter label="Category" value={filters.categoryId} options={categories} onChange={set('categoryId')} allLabel="All categories" />
            <SelectFilter label="Priority" value={filters.urgencyId} options={priorities} onChange={set('urgencyId')} allLabel="All priorities" />
            {isAdmin && <SelectFilter label="Team" value={filters.teamId} options={teams} onChange={set('teamId')} allLabel="All teams" />}
          </Stack>
          <Stack direction="row" useFlexGap spacing={2} sx={{ flexWrap: 'wrap' }}>
            <FormControlLabel control={<Switch checked={filters.assignedToMe} onChange={toggle('assignedToMe')} />} label="Assigned to me" />
            <FormControlLabel control={<Switch checked={filters.unassigned} onChange={toggle('unassigned')} />} label="Not taken" />
            <FormControlLabel control={<Switch checked={filters.needsTriage} onChange={toggle('needsTriage')} />} label="Needs triage" />
            <FormControlLabel control={<Switch checked={filters.includeClosed} onChange={toggle('includeClosed')} />} label="Include closed" />
          </Stack>
        </Stack>
      </Paper>

      {error && <ErrorState message={error} onRetry={reload} />}

      <Paper variant="outlined" aria-busy={loading}>
        {loading && !firstLoad && <LinearProgress aria-label="Updating the queue" />}
        {firstLoad && <LoadingState label="Loading the queue…" />}
        {!loading && data.items.length === 0 && (
          // UC-06 2a
          <EmptyState title={filtering ? 'No tickets match the filters' : 'No open tickets'}
            text={filtering ? 'Change or clear the filters.' : 'New tickets for your team will appear here.'}
            action={filtering && <Button onClick={() => { setFilters(EMPTY); setPage(0) }}>Clear filters</Button>} />
        )}
        {data.items.length > 0 && compact && (
          <Stack spacing={1.5} sx={{ p: 1.5 }}>
            {data.items.map((t) => <TicketCard key={t.id} ticket={t} to={queueTicketPath(t.id)} showStudent showSla />)}
          </Stack>
        )}
        {data.items.length > 0 && !compact && (
          <TableContainer>
            <Table aria-label="Ticket queue">
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>SLA</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Team / agent</TableCell>
                  <TableCell>Submitted</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.items.map((t) => (
                  <TableRow key={t.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(queueTicketPath(t.id))}>
                    <TableCell>#{t.id}</TableCell>
                    <TableCell>
                      {/* The link makes the row reachable with the keyboard */}
                      <Link component={RouterLink} to={queueTicketPath(t.id)} underline="hover" color="inherit" sx={{ fontWeight: 600, display: 'block' }}
                        onClick={(e) => e.stopPropagation()}>
                        {t.subject}
                      </Link>
                      <Typography variant="caption" color="text.secondary">{t.studentName}</Typography>
                    </TableCell>
                    <TableCell><PriorityChip name={t.urgencyName} level={t.urgencyLevel} /></TableCell>
                    <TableCell><SlaChip slaDueAt={t.slaDueAt} isOverdue={t.isOverdue} status={t.status} /></TableCell>
                    <TableCell><StatusBadge status={t.status} /></TableCell>
                    <TableCell>{t.categoryName ?? <Chip size="small" label="Needs triage" variant="outlined" color="warning" />}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{t.teamName ?? '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">{t.agentName ?? 'Not taken'}</Typography>
                    </TableCell>
                    <TableCell>{formatDateTime(t.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
        {data.items.length > 0 && (
          <TablePagination component="div" count={data.totalCount} page={page} onPageChange={(_, v) => setPage(v)}
            rowsPerPage={pageSize} onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} rowsPerPageOptions={[10, 20, 50]} />
        )}
      </Paper>
    </>
  )
}
