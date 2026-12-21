import { useMemo, useState } from 'react'
import { Alert, Button, Paper, Stack } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DataTable from '../common/DataTable'
import EntityFormDialog from '../common/EntityFormDialog'
import ConfirmDialog from '../common/ConfirmDialog'
import useApiList from '../../hooks/useApiList'
import useNotification from '../../context/useNotification'
import { parseApiError } from '../../services/apiClient'

/**
 * List + create/edit dialog + delete confirmation for one master data resource.
 * - service: createCrudService(...) instance
 * - columns: DataTable columns; fields: EntityFormDialog fields
 * - emptyValues: form values for "Add"; toFormValues(row): form values for "Edit"; toPayload(values): API input model
 * - filters / filterBar: current list filters and the controls that change them
 * - entityNoun: the name inside sentences (default: entityName in lower case)
 */
export default function CrudSection({
  entityName, entityNoun = entityName.toLowerCase(), service, columns, fields, emptyValues, toFormValues, toPayload, filters, filterBar, getRowLabel = (row) => row.name,
}) {
  const { notify } = useNotification()
  const { items, loading, error, reload } = useApiList(service.list, filters)
  const [editing, setEditing] = useState(null) // null = closed, {} = new, row = edit
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const initialValues = useMemo(() => (editing?.id ? toFormValues(editing) : emptyValues), [editing, toFormValues, emptyValues])

  const handleSubmit = async (values) => {
    const payload = toPayload(values)
    const saved = editing?.id ? await service.update(editing.id, payload) : await service.create(payload)
    setEditing(null)
    notify(`${entityName} "${getRowLabel(saved)}" ${editing?.id ? 'updated' : 'created'}.`)
    reload()
  }

  const handleDelete = async () => {
    setDeleteBusy(true)
    try {
      await service.remove(deleting.id)
      notify(`${entityName} "${getRowLabel(deleting)}" deleted.`)
      reload()
    } catch (err) {
      notify(parseApiError(err).message, 'error')
    } finally {
      setDeleteBusy(false)
      setDeleting(null)
    }
  }

  return (
    <>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ flex: 1, alignItems: { md: 'center' } }}>{filterBar}</Stack>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditing({})} sx={{ flexShrink: 0 }}>
            Add {entityNoun}
          </Button>
        </Stack>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <DataTable columns={columns} rows={items} loading={loading} getRowLabel={getRowLabel}
        emptyText={`No ${entityNoun} records match the filters.`}
        onEdit={(row) => setEditing(row)} onDelete={(row) => setDeleting(row)} />

      <EntityFormDialog
        open={!!editing}
        title={editing?.id ? `Edit ${entityNoun}` : `Add ${entityNoun}`}
        fields={fields}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${entityNoun}`}
        message={deleting ? `Delete "${getRowLabel(deleting)}"? This cannot be undone from the app.` : ''}
        confirmText="Delete"
        confirmColor="error"
        loading={deleteBusy}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
