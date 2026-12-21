import { useState } from 'react'
import { Chip } from '@mui/material'
import CrudSection from '../../components/masterData/CrudSection'
import SearchField from '../../components/masterData/SearchField'
import { prioritiesService } from '../../services/masterDataServices'
import { integerBetween, name, optionalMax } from '../../services/masterDataValidators'

const LEVEL_COLORS = { 1: 'success', 2: 'info', 3: 'warning', 4: 'error' }

const COLUMNS = [
  { field: 'level', header: 'Level', render: (row) => <Chip size="small" label={row.level} color={LEVEL_COLORS[row.level] ?? 'error'} /> },
  { field: 'name', header: 'Name' },
  { field: 'description', header: 'Description' },
]

const FIELDS = [
  { name: 'name', label: 'Name', validate: name(10) },
  { name: 'level', label: 'Level (1 = lowest, unique)', type: 'number', min: 1, max: 10, validate: integerBetween(1, 10, 'Level') },
  { name: 'description', label: 'Description (optional)', type: 'textarea', validate: optionalMax(200, 'Description') },
]

const EMPTY = { name: '', level: '', description: '' }
const toFormValues = (row) => ({ name: row.name, level: String(row.level), description: row.description ?? '' })
const toPayload = (v) => ({ name: v.name.trim(), level: Number(v.level), description: v.description.trim() || null })

/** Priorities (the ERD "Urgency"): ordered by level; used by tickets and SLA policies. */
export default function PrioritiesPage() {
  const [search, setSearch] = useState('')

  return (
    <CrudSection entityName="Priority" service={prioritiesService} columns={COLUMNS} fields={FIELDS}
      emptyValues={EMPTY} toFormValues={toFormValues} toPayload={toPayload}
      filters={{ search }} filterBar={<SearchField value={search} onChange={setSearch} />} />
  )
}
