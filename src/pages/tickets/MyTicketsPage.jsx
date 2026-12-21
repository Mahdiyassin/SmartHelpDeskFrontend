import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Button, LinearProgress, Link, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add'
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined'
import PageHeader from '../../components/common/PageHeader'
import SearchField from '../../components/masterData/SearchField'
import SelectFilter from '../../components/masterData/SelectFilter'
import { PriorityChip } from '../../components/tickets/TicketChips'
import StatusBadge from '../../components/tickets/StatusBadge'
import TicketCard from '../../components/tickets/TicketCard'
import EmptyState from '../../components/feedback/EmptyState'
import ErrorState from '../../components/feedback/ErrorState'
import LoadingState from '../../components/feedback/LoadingState'
import useApiData from '../../hooks/useApiData'
import ticketsService from '../../services/ticketsService'
import { formatDateTime } from '../../services/format'
import { ROUTES, ticketPath } from '../../config/routes'
import { TICKET_STATUSES } from '../../config/ticketOptions'

/** UC-03 Track ticket status: the student's tickets (cards on phones and tablets, a table on desktop). */
export default function MyTicketsPage() {
  const navigate = useNavigate()
  const theme = useTheme()
  const compact = useMediaQuery(theme.breakpoints.down('md'))
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const { data, loading, error, reload } = useApiData(ticketsService.listMine, { search, status, page: page + 1, pageSize }, { items: [], totalCount: 0 })
  const filtering = search || status
  const firstLoad = loading && data.items.length === 0

  const pagination = (
    <TablePagination component="div" count={data.totalCount} page={page} onPageChange={(_, v) => setPage(v)}
      rowsPerPage={pageSize} onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} rowsPerPageOptions={[10, 20, 50]} />
  )

  let content
  if (firstLoad) {
    content = <LoadingState label="Loading your tickets…" />
  } else if (!loading && data.totalCount === 0) {
    content = filtering ? (
      <EmptyState icon={SearchOffOutlinedIcon} title="No tickets match the filters" text="Change the search or the status filter."
        action={<Button onClick={() => { setSearch(''); setStatus('') }}>Clear filters</Button>} />
    ) : (
      // UC-03 2a
      <EmptyState title="No tickets yet" text="When you submit a ticket, you can follow its status here."
        action={<Button variant="contained" component={RouterLink} to={ROUTES.newTicket} startIcon={<AddIcon />}>Submit your first ticket</Button>} />
    )
  } else if (compact) {
    content = (
      <>
        <Stack spacing={1.5} sx={{ p: 1.5 }}>
          {data.items.map((t) => <TicketCard key={t.id} ticket={t} to={ticketPath(t.id)} />)}
        </Stack>
        {pagination}
      </>
    )
  } else {
    content = (
      <>
        <TableContainer>
          <Table aria-label="My tickets">
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Last update</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((t) => (
                <TableRow key={t.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(ticketPath(t.id))}>
                  <TableCell>#{t.id}</TableCell>
                  <TableCell>
                    {/* The link makes the row reachable with the keyboard */}
                    <Link component={RouterLink} to={ticketPath(t.id)} underline="hover" color="inherit" sx={{ fontWeight: 600 }}
                      onClick={(e) => e.stopPropagation()}>
                      {t.subject}
                    </Link>
                  </TableCell>
                  <TableCell><StatusBadge status={t.status} /></TableCell>
                  <TableCell>{t.categoryName ?? 'Being reviewed'}</TableCell>
                  <TableCell><PriorityChip name={t.urgencyName} level={t.urgencyLevel} /></TableCell>
                  <TableCell>{formatDateTime(t.updatedAt ?? t.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {pagination}
      </>
    )
  }

  return (
    <>
      <PageHeader title="My tickets" subtitle="Follow the status of your requests"
        actions={<Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to={ROUTES.newTicket}>New ticket</Button>} />

      <Paper variant="outlined" component="search" sx={{ p: 2, mb: 2 }} aria-label="Filter tickets">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <SearchField value={search} onChange={(v) => { setSearch(v); setPage(0) }} label="Search by number or subject" />
          <SelectFilter label="Status" value={status} options={TICKET_STATUSES} onChange={(v) => { setStatus(v); setPage(0) }} allLabel="All statuses" />
        </Stack>
      </Paper>

      {error && <ErrorState message={error} onRetry={reload} />}

      <Paper variant="outlined" aria-busy={loading}>
        {loading && !firstLoad && <LinearProgress aria-label="Updating the list" />}
        {content}
      </Paper>
    </>
  )
}
