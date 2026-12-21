import { useState } from 'react'
import CrudSection from '../../components/masterData/CrudSection'
import SearchField from '../../components/masterData/SearchField'
import { teamsService } from '../../services/masterDataServices'
import { name, optionalEmail, optionalMax } from '../../services/masterDataValidators'

const COLUMNS = [
  { field: 'name', header: 'Name' },
  { field: 'email', header: 'Email' },
  { field: 'memberCount', header: 'Members', align: 'right' },
  { field: 'categoryCount', header: 'Categories', align: 'right' },
]

const FIELDS = [
  { name: 'name', label: 'Name', validate: name(80) },
  { name: 'email', label: 'Team email (optional)', type: 'email', validate: (v) => optionalEmail(v) || optionalMax(120, 'Email')(v) },
]

const EMPTY = { name: '', email: '' }
const toFormValues = (row) => ({ name: row.name, email: row.email ?? '' })
const toPayload = (v) => ({ name: v.name.trim(), email: v.email.trim() || null })

/** Teams (support queues): agents belong to a team; categories are routed to a team. */
export default function TeamsPage() {
  const [search, setSearch] = useState('')

  return (
    <CrudSection entityName="Team" service={teamsService} columns={COLUMNS} fields={FIELDS}
      emptyValues={EMPTY} toFormValues={toFormValues} toPayload={toPayload}
      filters={{ search }} filterBar={<SearchField value={search} onChange={setSearch} />} />
  )
}
