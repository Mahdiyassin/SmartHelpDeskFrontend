import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert, Box, Chip, FormControlLabel, LinearProgress, Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer,
  TableHead, TablePagination, TableRow, Typography,
} from '@mui/material'
import PageHeader from '../../components/common/PageHeader'
import SearchField from '../../components/masterData/SearchField'
import SelectFilter from '../../components/masterData/SelectFilter'
import { PriorityChip, SlaChip, TicketStatusChip } from '../../components/tickets/TicketChips'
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
  const { user } = useAuth()
  const isAdmin = hasAnyRole(user, ADMIN_ROLES)
  const categories = useLookup(categoriesService)
  const priorities = useLookup(prioritiesService)
  const teams = useLookup(teamsService)
  const [filters, setFilters] = useState(EMPTY)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)

  const { data, loading, error } = useApiData(agentService.queue, { ...filters, page: page + 1, pageSize }, { items: [], totalCount: 0 })
  const set = (key) => (value) => { setFilters((f) => ({ ...f, [key]: value })); setPage(0) }
  const toggle = (key) => (event) => set(key)(event.target.checked)

  return (
    <>
      <PageHeader title="Ticket queue" subtitle={isAdmin ? 'All teams (filter by team below)' : 'Your team\'s tickets, sorted by priority and SLA deadline'} />

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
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

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined">
        {loading && <LinearProgress />}
        <TableContainer>
          <Table>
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
                    <Typography sx={{ fontWeight: 600 }}>{t.subject}</Typography>
                    <Typography variant="caption" color="text.secondary">{t.studentName}</Typography>
                  </TableCell>
                  <TableCell><PriorityChip name={t.urgencyName} level={t.urgencyLevel} /></TableCell>
                  <TableCell><SlaChip slaDueAt={t.slaDueAt} isOverdue={t.isOverdue} status={t.status} /></TableCell>
                  <TableCell><TicketStatusChip status={t.status} /></TableCell>
                  <TableCell>{t.categoryName ?? <Chip size="small" color="warning" label="Needs triage" />}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{t.teamName ?? '—'}</Typography>
                    <Typography variant="caption" color="text.secondary">{t.agentName ?? 'Not taken'}</Typography>
                  </TableCell>
                  <TableCell>{formatDateTime(t.createdAt)}</TableCell>
                </TableRow>
              ))}
              {!loading && data.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8}>
                    {/* UC-06 2a */}
                    <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>No open tickets.</Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={data.totalCount} page={page} onPageChange={(_, v) => setPage(v)}
          rowsPerPage={pageSize} onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} rowsPerPageOptions={[10, 20, 50]} />
      </Paper>
    </>
  )
}
