import { useEffect, useState } from 'react'
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography,
} from '@mui/material'
import useLookup from '../../hooks/useLookup'
import useApiData from '../../hooks/useApiData'
import ConfirmDialog from '../common/ConfirmDialog'
import { categoriesService, prioritiesService, teamsService } from '../../services/masterDataServices'
import { agentService } from '../../services/ticketsService'

const ACTIVE = { isActive: true }

/**
 * Staff controls under the ticket info: take the ticket, correct category / priority (UC-06 3a),
 * reassign to another team (UC-08 1a) and close.
 * A category change is confirmed first: when the category belongs to another team, the ticket leaves this queue.
 */
export default function TicketActions({ ticket, currentUserId, busy, onClaim, onCategory, onUrgency, onReassign, onClose }) {
  const { data: categories } = useApiData(categoriesService.list, ACTIVE, [])
  const priorities = useLookup(prioritiesService)
  const [reassignOpen, setReassignOpen] = useState(false)
  const [pendingCategory, setPendingCategory] = useState(null)
  const movesTeam = pendingCategory && pendingCategory.teamId !== ticket.team?.id

  const confirmCategory = async () => {
    const category = pendingCategory
    setPendingCategory(null)
    await onCategory(category.id)
  }
  const closed = ticket.status === 'Closed'
  const mine = ticket.agent?.id === currentUserId

  return (
    <Stack spacing={1.5}>
      {!closed && !mine && (
        <Button variant="contained" onClick={onClaim} disabled={busy}>
          {ticket.agent ? 'Take over this ticket' : 'Take this ticket'}
        </Button>
      )}
      <TextField select size="small" label="Correct category" value={ticket.category?.id ?? ''} disabled={busy || closed}
        onChange={(e) => setPendingCategory(categories.find((c) => c.id === Number(e.target.value)) ?? null)}>
        {!ticket.category && <MenuItem value="" disabled>Unclassified</MenuItem>}
        {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
      </TextField>
      <TextField select size="small" label="Correct priority" value={ticket.urgency.id} disabled={busy || closed}
        onChange={(e) => onUrgency(Number(e.target.value))}>
        {priorities.map((p) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
      </TextField>
      <Stack direction="row" spacing={1}>
        <Button variant="outlined" onClick={() => setReassignOpen(true)} disabled={busy || closed} sx={{ flex: 1 }}>Reassign</Button>
        <Button variant="outlined" color="inherit" onClick={onClose} disabled={busy || closed} sx={{ flex: 1 }}>Close ticket</Button>
      </Stack>
      <ConfirmDialog open={!!pendingCategory} loading={busy}
        title="Change the category?"
        message={pendingCategory && (movesTeam
          ? `"${pendingCategory.name}" belongs to ${pendingCategory.teamName}. The ticket will move to the ${pendingCategory.teamName} queue${ticket.team ? ` and leave ${ticket.team.name}` : ''}.`
          : `The category becomes "${pendingCategory.name}". The ticket stays with ${ticket.team?.name ?? 'its team'}.`)}
        confirmText={movesTeam ? `Move to ${pendingCategory?.teamName}` : 'Change category'}
        onConfirm={confirmCategory} onClose={() => setPendingCategory(null)} />
      <ReassignDialog open={reassignOpen} ticket={ticket} busy={busy}
        onClose={() => setReassignOpen(false)}
        onSubmit={async (input) => { if (await onReassign(input)) setReassignOpen(false) }} />
    </Stack>
  )
}

/** Choose the team and, optionally, one of its agents. */
function ReassignDialog({ open, ticket, busy, onClose, onSubmit }) {
  const teams = useLookup(teamsService)
  const [teamId, setTeamId] = useState('')
  const [agentId, setAgentId] = useState('')
  const [agents, setAgents] = useState([])

  useEffect(() => {
    let active = true
    if (teamId) agentService.agents(teamId).then((list) => active && setAgents(list)).catch(() => active && setAgents([]))
    return () => { active = false }
  }, [teamId])

  const changeTeam = (value) => {
    setTeamId(value)
    setAgentId('')
    setAgents([])
  }

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth
      slotProps={{ transition: { onEnter: () => changeTeam(ticket.team?.id ?? '') } }}>
      <DialogTitle>Reassign ticket #{ticket.id}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">The ticket moves to the team's queue (and leaves yours if it is another team). Pick an agent to hand it over directly.</Typography>
          <TextField select label="Team" value={teamId} onChange={(e) => changeTeam(e.target.value)}>
            {teams.map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
          </TextField>
          <TextField select label="Agent (optional)" value={agentId} onChange={(e) => setAgentId(e.target.value)} disabled={!teamId}>
            <MenuItem value="">Anyone in the team</MenuItem>
            {agents.map((a) => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="contained" disabled={busy || !teamId}
          onClick={() => onSubmit({ teamId: Number(teamId), agentId: agentId ? Number(agentId) : null })}>Reassign</Button>
      </DialogActions>
    </Dialog>
  )
}
