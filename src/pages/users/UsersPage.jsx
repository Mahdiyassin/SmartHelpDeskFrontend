import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Box, Button, Chip, LinearProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, Typography,
} from '@mui/material'
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined'
import PageHeader from '../../components/common/PageHeader'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import UserStatusChip from '../../components/common/UserStatusChip'
import UserFilters from '../../components/users/UserFilters'
import InviteUserDialog from '../../components/users/InviteUserDialog'
import EditUserDialog from '../../components/users/EditUserDialog'
import UserActionsMenu from '../../components/users/UserActionsMenu'
import useAuth from '../../context/useAuth'
import useNotification from '../../context/useNotification'
import usersService from '../../services/usersService'
import { parseApiError } from '../../services/apiClient'
import { ROLES } from '../../config/roles'

const EMPTY_FILTERS = { name: '', email: '', role: '', status: '' }
const TEXT_FILTER_DELAY_MS = 400

// Confirmation texts for the actions that need one
const CONFIRMATIONS = {
  deactivate: { title: 'Deactivate user', confirmText: 'Deactivate', color: 'warning', message: (u) => `${u.email} will not be able to sign in until the account is activated again.` },
  delete: { title: 'Delete user', confirmText: 'Delete', color: 'error', message: (u) => `Delete ${u.email}? The account is removed from the list and cannot sign in.` },
}

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })

/** UC-11 User management: list with filters, invite, edit, activate/deactivate, unlock, resend invitation, delete. */
export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const { notify } = useNotification()

  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(0) // MUI is 0-based, the API is 1-based
  const [pageSize, setPageSize] = useState(10)
  const [reloadKey, setReloadKey] = useState(0)
  // Last answer of the API and the request it belongs to (loading = the current request has no answer yet)
  const [response, setResponse] = useState({ key: null, data: { items: [], totalCount: 0 }, error: null })

  const [inviteOpen, setInviteOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [confirm, setConfirm] = useState(null) // { action, user }
  const [confirming, setConfirming] = useState(false)

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  // Text filters wait until the user stops typing; selects apply at once
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedFilters(filters)
      setPage(0)
    }, TEXT_FILTER_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters])

  const requestKey = JSON.stringify({ appliedFilters, page, pageSize, reloadKey })
  const loading = response.key !== requestKey
  const result = response.data
  const error = response.error

  useEffect(() => {
    let active = true
    usersService.list({ ...appliedFilters, page: page + 1, pageSize })
      .then((data) => active && setResponse({ key: requestKey, data, error: null }))
      .catch((err) => active && setResponse((current) => ({ ...current, key: requestKey, error: parseApiError(err).message })))
    return () => { active = false }
  }, [appliedFilters, page, pageSize, requestKey])

  const runAction = async (action, target) => {
    const calls = {
      resend: () => usersService.resendInvitation(target.id).then((r) => r.message),
      unlock: () => usersService.unlock(target.id).then(() => `${target.email} was unlocked.`),
      activate: () => usersService.activate(target.id).then(() => `${target.email} was activated.`),
      deactivate: () => usersService.deactivate(target.id).then(() => `${target.email} was deactivated.`),
      delete: () => usersService.remove(target.id).then(() => `${target.email} was deleted.`),
    }
    try {
      notify(await calls[action]())
      reload()
    } catch (err) {
      notify(parseApiError(err).message, 'error')
    }
  }

  const handleAction = (action, target) => {
    if (action === 'edit') setEditingUser(target)
    else if (CONFIRMATIONS[action]) setConfirm({ action, user: target })
    else runAction(action, target)
  }

  const handleConfirm = async () => {
    setConfirming(true)
    await runAction(confirm.action, confirm.user)
    setConfirming(false)
    setConfirm(null)
  }

  const confirmation = confirm ? CONFIRMATIONS[confirm.action] : null

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Students register themselves; agents and admins are invited."
        actions={<Button variant="contained" startIcon={<PersonAddAlt1OutlinedIcon />} onClick={() => setInviteOpen(true)}>Invite user</Button>}
      />

      <UserFilters filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY_FILTERS)} />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined">
        {loading && <LinearProgress />}
        <TableContainer>
          <Table size="medium">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Team</TableCell>
                <TableCell>Student no.</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.items.map((row) => {
                const isSelf = row.id === currentUser?.id
                const isSuperAdmin = row.role === ROLES.superAdmin
                return (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      {row.fullName || <Typography component="span" color="text.secondary" sx={{ fontStyle: 'italic' }}>Not registered yet</Typography>}
                      {isSelf && <Chip label="You" size="small" sx={{ ml: 1 }} />}
                    </TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.role}</TableCell>
                    <TableCell>{row.teamName || '—'}</TableCell>
                    <TableCell>{row.studentNumber || '—'}</TableCell>
                    <TableCell><UserStatusChip status={row.status} /></TableCell>
                    <TableCell>{formatDate(row.createdAt)}</TableCell>
                    <TableCell align="right">
                      {!isSuperAdmin && <UserActionsMenu user={row} isSelf={isSelf} onAction={handleAction} />}
                    </TableCell>
                  </TableRow>
                )
              })}
              {!loading && result.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>No users match the filters.</Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={result.totalCount}
          page={page}
          onPageChange={(_, value) => setPage(value)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(event) => { setPageSize(Number(event.target.value)); setPage(0) }}
          rowsPerPageOptions={[10, 20, 50]}
        />
      </Paper>

      <InviteUserDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvited={(invited) => { setInviteOpen(false); notify(`Invitation sent to ${invited.email}.`); reload() }}
      />

      <EditUserDialog
        user={editingUser}
        isSelf={editingUser?.id === currentUser?.id}
        onClose={() => setEditingUser(null)}
        onSaved={(saved) => { setEditingUser(null); notify(`${saved.email} was updated.`); reload() }}
      />

      <ConfirmDialog
        open={!!confirm}
        title={confirmation?.title}
        message={confirm ? confirmation.message(confirm.user) : ''}
        confirmText={confirmation?.confirmText}
        confirmColor={confirmation?.color}
        loading={confirming}
        onConfirm={handleConfirm}
        onClose={() => setConfirm(null)}
      />
    </>
  )
}
