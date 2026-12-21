import { Link as RouterLink } from 'react-router-dom'
import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material'
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined'
import StatusBadge from './StatusBadge'
import { PriorityChip, SlaChip } from './TicketChips'
import { formatDateTime } from '../../services/format'

/**
 * One ticket as a card (lists on phones and tablets). The whole card is one link,
 * reachable with Tab and opened with Enter.
 * showStudent / showSla: extra lines for the agent queue.
 */
export default function TicketCard({ ticket, to, showStudent = false, showSla = false }) {
  const t = ticket
  return (
    <Card variant="outlined" component="article">
      <CardActionArea component={RouterLink} to={to}>
        <CardContent>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1, flexWrap: 'wrap', rowGap: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>#{t.id}</Typography>
            <StatusBadge status={t.status} />
            {t.urgencyName && <PriorityChip name={t.urgencyName} level={t.urgencyLevel} />}
            {showSla && <SlaChip slaDueAt={t.slaDueAt} isOverdue={t.isOverdue} status={t.status} />}
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{t.subject}</Typography>
              {showStudent && t.studentName && <Typography variant="body2" color="text.secondary">{t.studentName}</Typography>}
              <Typography variant="body2" color="text.secondary">
                {t.categoryName ?? (showSla ? <Chip component="span" size="small" label="Needs triage" /> : 'Being reviewed')}
                {' · '}
                {showStudent ? (t.agentName ?? 'Not taken') : `Updated ${formatDateTime(t.updatedAt ?? t.createdAt)}`}
              </Typography>
            </Box>
            <ChevronRightOutlinedIcon color="action" aria-hidden="true" />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
