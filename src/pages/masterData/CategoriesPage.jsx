import { useMemo, useState } from 'react'
import { Chip } from '@mui/material'
import CrudSection from '../../components/masterData/CrudSection'
import SearchField from '../../components/masterData/SearchField'
import SelectFilter from '../../components/masterData/SelectFilter'
import useLookup from '../../hooks/useLookup'
import { categoriesService, teamsService } from '../../services/masterDataServices'
import { name, optionalMax, selected } from '../../services/masterDataValidators'

const COLUMNS = [
  { field: 'name', header: 'Name' },
  { field: 'description', header: 'Description' },
  { field: 'teamName', header: 'Team' },
  { field: 'slaPolicyCount', header: 'SLA policies', align: 'right' },
  { field: 'isActive', header: 'Status', render: (row) => <Chip size="small" label={row.isActive ? 'Active' : 'Inactive'} color={row.isActive ? 'success' : 'default'} variant={row.isActive ? 'filled' : 'outlined'} /> },
]

const STATUS_OPTIONS = [{ id: 'true', name: 'Active' }, { id: 'false', name: 'Inactive' }]
const EMPTY = { name: '', description: '', teamId: '', isActive: true }
const toFormValues = (row) => ({ name: row.name, description: row.description ?? '', teamId: row.teamId, isActive: row.isActive })
const toPayload = (v) => ({ name: v.name.trim(), description: v.description.trim() || null, teamId: Number(v.teamId), isActive: v.isActive })

/** Ticket categories: each one is routed to a team; inactive categories are hidden from ticket forms. */
export default function CategoriesPage() {
  const teams = useLookup(teamsService)
  const [search, setSearch] = useState('')
  const [teamId, setTeamId] = useState('')
  const [isActive, setIsActive] = useState('')

  const fields = useMemo(() => [
    { name: 'name', label: 'Name', validate: name(80) },
    { name: 'description', label: 'Description (optional)', type: 'textarea', validate: optionalMax(255, 'Description') },
    { name: 'teamId', label: 'Team (receives the tickets)', type: 'select', options: teams, validate: selected('a team') },
    { name: 'isActive', label: 'Active', type: 'switch' },
  ], [teams])

  return (
    <CrudSection entityName="Category" service={categoriesService} columns={COLUMNS} fields={fields}
      emptyValues={EMPTY} toFormValues={toFormValues} toPayload={toPayload}
      filters={{ search, teamId, isActive }}
      filterBar={(
        <>
          <SearchField value={search} onChange={setSearch} />
          <SelectFilter label="Team" value={teamId} options={teams} onChange={setTeamId} allLabel="All teams" />
          <SelectFilter label="Status" value={isActive} options={STATUS_OPTIONS} onChange={setIsActive} allLabel="All statuses" />
        </>
      )} />
  )
}
