import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert, Box, Button, LinearProgress, Link, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PageHeader from '../../components/common/PageHeader'
import SearchField from '../../components/masterData/SearchField'
import SelectFilter from '../../components/masterData/SelectFilter'
import { PriorityChip, TicketStatusChip } from '../../components/tickets/TicketChips'
import useApiData from '../../hooks/useApiData'
import ticketsService from '../../services/ticketsService'
import { formatDateTime } from '../../services/format'
import { ROUTES, ticketPath } from '../../config/routes'
import { TICKET_STATUSES } from '../../config/ticketOptions'

/** UC-03 Track ticket status: the student's tickets. */
export default function MyTicketsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  const { data, loading, error } = useApiData(ticketsService.listMine, { search, status, page: page + 1, pageSize }, { items: [], totalCount: 0 })
  const filtering = search || status

  return (
    <>
      <PageHeader title="My tickets" subtitle="Follow the status of your requests"
        actions={<Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to={ROUTES.newTicket}>New ticket</Button>} />

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <SearchField value={search} onChange={(v) => { setSearch(v); setPage(0) }} label="Search by number or subject" />
          <SelectFilter label="Status" value={status} options={TICKET_STATUSES} onChange={(v) => { setStatus(v); setPage(0) }} allLabel="All statuses" />
        </Stack>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined">
        {loading && <LinearProgress />}
        {!loading && data.totalCount === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            {/* UC-03 2a */}
            <Typography sx={{ mb: 1 }}>{filtering ? 'No tickets match the filters.' : 'No tickets yet.'}</Typography>
            {!filtering && <Link component={RouterLink} to={ROUTES.newTicket} sx={{ fontWeight: 600 }}>Submit your first ticket</Link>}
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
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
                      <TableCell sx={{ fontWeight: 600 }}>{t.subject}</TableCell>
                      <TableCell><TicketStatusChip status={t.status} /></TableCell>
                      <TableCell>{t.categoryName ?? 'Being reviewed'}</TableCell>
                      <TableCell><PriorityChip name={t.urgencyName} level={t.urgencyLevel} /></TableCell>
                      <TableCell>{formatDateTime(t.updatedAt ?? t.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination component="div" count={data.totalCount} page={page} onPageChange={(_, v) => setPage(v)}
              rowsPerPage={pageSize} onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} rowsPerPageOptions={[10, 20, 50]} />
          </>
        )}
      </Paper>
    </>
  )
}
