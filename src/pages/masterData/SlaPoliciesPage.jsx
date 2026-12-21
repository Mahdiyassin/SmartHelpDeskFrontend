import { useMemo, useState } from 'react'
import CrudSection from '../../components/masterData/CrudSection'
import SelectFilter from '../../components/masterData/SelectFilter'
import useLookup from '../../hooks/useLookup'
import useApiList from '../../hooks/useApiList'
import { categoriesService, prioritiesService, slaPoliciesService, teamsService } from '../../services/masterDataServices'
import { integerBetween, selected } from '../../services/masterDataValidators'

const hours = (value) => (value === 1 ? '1 hour' : `${value} hours`)

const COLUMNS = [
  { field: 'categoryName', header: 'Category' },
  { field: 'teamName', header: 'Team' },
  { field: 'urgencyName', header: 'Priority' },
  { field: 'responseHours', header: 'First response', render: (row) => hours(row.responseHours) },
  { field: 'resolutionHours', header: 'Resolution', render: (row) => hours(row.resolutionHours) },
]

const EMPTY = { categoryId: '', urgencyId: '', responseHours: '', resolutionHours: '' }
const toFormValues = (row) => ({ categoryId: row.categoryId, urgencyId: row.urgencyId, responseHours: String(row.responseHours), resolutionHours: String(row.resolutionHours) })
const toPayload = (v) => ({ categoryId: Number(v.categoryId), urgencyId: Number(v.urgencyId), responseHours: Number(v.responseHours), resolutionHours: Number(v.resolutionHours) })
const rowLabel = (row) => `${row.categoryName} / ${row.urgencyName}`

/** SLA policies: target hours for each (category, priority) pair. */
export default function SlaPoliciesPage() {
  const teams = useLookup(teamsService)
  // All categories (inactive ones too, so their existing policies can still be edited)
  const { items: allCategories } = useApiList(categoriesService.list)
  const categories = useMemo(
    () => allCategories.map((c) => ({ id: c.id, name: c.isActive ? c.name : `${c.name} (inactive)` })),
    [allCategories],
  )
  const priorities = useLookup(prioritiesService)
  const [teamId, setTeamId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [urgencyId, setUrgencyId] = useState('')

  const fields = useMemo(() => [
    { name: 'categoryId', label: 'Category', type: 'select', options: categories, validate: selected('a category') },
    { name: 'urgencyId', label: 'Priority', type: 'select', options: priorities, validate: selected('a priority') },
    { name: 'responseHours', label: 'First response (hours)', type: 'number', min: 1, max: 2160, validate: integerBetween(1, 2160, 'Response hours') },
    {
      name: 'resolutionHours', label: 'Resolution (hours)', type: 'number', min: 1, max: 2160,
      validate: (value, values) => integerBetween(1, 2160, 'Resolution hours')(value)
        || (Number(value) < Number(values.responseHours) ? 'Resolution cannot be shorter than the first response.' : undefined),
    },
  ], [categories, priorities])

  return (
    <CrudSection entityName="SLA policy" entityNoun="SLA policy" service={slaPoliciesService} columns={COLUMNS} fields={fields}
      emptyValues={EMPTY} toFormValues={toFormValues} toPayload={toPayload} getRowLabel={rowLabel}
      filters={{ teamId, categoryId, urgencyId }}
      filterBar={(
        <>
          <SelectFilter label="Team" value={teamId} options={teams} onChange={setTeamId} allLabel="All teams" />
          <SelectFilter label="Category" value={categoryId} options={categories} onChange={setCategoryId} allLabel="All categories" />
          <SelectFilter label="Priority" value={urgencyId} options={priorities} onChange={setUrgencyId} allLabel="All priorities" />
        </>
      )} />
  )
}
