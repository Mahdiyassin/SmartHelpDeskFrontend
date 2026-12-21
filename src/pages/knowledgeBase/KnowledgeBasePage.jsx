import { useState } from 'react'
import {
  Alert, Box, Button, Chip, IconButton, LinearProgress, Link, Paper, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TablePagination, TableRow, Tooltip,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import UnarchiveOutlinedIcon from '@mui/icons-material/UnarchiveOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import PageHeader from '../../components/common/PageHeader'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import SearchField from '../../components/masterData/SearchField'
import SelectFilter from '../../components/masterData/SelectFilter'
import KbArticleDialog from '../../components/knowledgeBase/KbArticleDialog'
import KbArticleViewDialog from '../../components/knowledgeBase/KbArticleViewDialog'
import useApiData from '../../hooks/useApiData'
import useLookup from '../../hooks/useLookup'
import useAuth from '../../context/useAuth'
import useNotification from '../../context/useNotification'
import { kbArticlesService } from '../../services/adminServices'
import { categoriesService } from '../../services/masterDataServices'
import { parseApiError } from '../../services/apiClient'
import { formatDate } from '../../services/format'
import { ADMIN_ROLES, hasAnyRole } from '../../config/roles'
import { KB_STATUSES } from '../../config/ticketOptions'

/** UC-10 Manage knowledge base (agents read; admins add, edit, archive and delete). */
export default function KnowledgeBasePage() {
  const { user } = useAuth()
  const canEdit = hasAnyRole(user, ADMIN_ROLES)
  const { notify } = useNotification()
  const categories = useLookup(categoriesService)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [editor, setEditor] = useState({ open: false, article: null })
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const { data, loading, error, reload } = useApiData(kbArticlesService.list,
    { search, categoryId, status, page: page + 1, pageSize }, { items: [], totalCount: 0 })

  const act = async (action, success) => {
    setBusy(true)
    try {
      const result = await action()
      notify(success)
      reload()
      return result
    } catch (err) {
      notify(parseApiError(err).message, 'error')
      return null
    } finally {
      setBusy(false)
    }
  }

  const open = async (row, mode) => {
    try {
      const article = await kbArticlesService.getById(row.id)
      if (mode === 'view') setViewing(article)
      else setEditor({ open: true, article })
    } catch (err) {
      notify(parseApiError(err).message, 'error')
    }
  }

  return (
    <>
      <PageHeader title="Knowledge base" subtitle="Official university articles the AI uses to suggest cited answers"
        actions={canEdit && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditor({ open: true, article: null })}>Add article</Button>} />

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <SearchField value={search} onChange={(v) => { setSearch(v); setPage(0) }} label="Search by title" />
          <SelectFilter label="Category" value={categoryId} options={categories} onChange={(v) => { setCategoryId(v); setPage(0) }} allLabel="All categories" />
          <SelectFilter label="Status" value={status} options={KB_STATUSES} onChange={(v) => { setStatus(v); setPage(0) }} allLabel="All statuses" />
        </Stack>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined">
        {loading && <LinearProgress />}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Version</TableCell>
                <TableCell align="right">Passages</TableCell>
                <TableCell>Updated</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell>
                    <Box sx={{ fontWeight: 600 }}>{a.title}</Box>
                    <Link href={a.sourceUrl} target="_blank" rel="noopener noreferrer" variant="caption">{a.sourceUrl}</Link>
                  </TableCell>
                  <TableCell>{a.categoryName}</TableCell>
                  <TableCell><Chip size="small" label={a.status} color={a.status === 'Active' ? 'success' : 'default'} variant={a.status === 'Active' ? 'filled' : 'outlined'} /></TableCell>
                  <TableCell align="right">{a.version}</TableCell>
                  <TableCell align="right">{a.passageCount}</TableCell>
                  <TableCell>{formatDate(a.updatedAt ?? a.createdAt)}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="View passages"><IconButton onClick={() => open(a, 'view')} aria-label={`View ${a.title}`}><VisibilityOutlinedIcon /></IconButton></Tooltip>
                    {canEdit && (
                      <>
                        <Tooltip title="Edit"><IconButton onClick={() => open(a, 'edit')} aria-label={`Edit ${a.title}`}><EditOutlinedIcon /></IconButton></Tooltip>
                        {a.status === 'Active' ? (
                          <Tooltip title="Archive (no longer suggested)"><IconButton disabled={busy} aria-label={`Archive ${a.title}`}
                            onClick={() => act(() => kbArticlesService.archive(a.id), `"${a.title}" archived.`)}><ArchiveOutlinedIcon /></IconButton></Tooltip>
                        ) : (
                          <Tooltip title="Activate"><IconButton disabled={busy} aria-label={`Activate ${a.title}`}
                            onClick={() => act(() => kbArticlesService.activate(a.id), `"${a.title}" activated.`)}><UnarchiveOutlinedIcon /></IconButton></Tooltip>
                        )}
                        <Tooltip title="Delete"><IconButton color="error" onClick={() => setDeleting(a)} aria-label={`Delete ${a.title}`}><DeleteOutlinedIcon /></IconButton></Tooltip>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && data.items.length === 0 && (
                <TableRow><TableCell colSpan={7}><Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>No articles.</Box></TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={data.totalCount} page={page} onPageChange={(_, v) => setPage(v)}
          rowsPerPage={pageSize} onRowsPerPageChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} rowsPerPageOptions={[10, 20, 50]} />
      </Paper>

      <KbArticleDialog open={editor.open} article={editor.article} onClose={() => setEditor({ open: false, article: null })}
        onSaved={(saved, created) => {
          setEditor({ open: false, article: null })
          notify(`"${saved.title}" ${created ? 'added' : 'updated'}: ${saved.passageCount} ${saved.passageCount === 1 ? 'passage' : 'passages'} indexed.`)
          reload()
        }} />
      <KbArticleViewDialog article={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog open={!!deleting} title="Delete article" confirmText="Delete" confirmColor="error" loading={busy}
        message={deleting ? `Delete "${deleting.title}"? Articles cited in replies cannot be deleted; archive them instead.` : ''}
        onConfirm={async () => { await act(() => kbArticlesService.remove(deleting.id), `"${deleting.title}" deleted.`); setDeleting(null) }}
        onClose={() => setDeleting(null)} />
    </>
  )
}
