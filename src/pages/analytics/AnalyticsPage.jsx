import { useState } from 'react'
import { Alert, Box, LinearProgress, Paper, Stack, Tab, Tabs, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import PageHeader from '../../components/common/PageHeader'
import SelectFilter from '../../components/masterData/SelectFilter'
import StatTile from '../../components/analytics/StatTile'
import ChartCard from '../../components/analytics/ChartCard'
import DateRangeFilter from '../../components/analytics/DateRangeFilter'
import ModelRunsSection from '../../components/analytics/ModelRunsSection'
import { CountBars, DailyBars } from '../../components/analytics/Charts'
import useApiData from '../../hooks/useApiData'
import useLookup from '../../hooks/useLookup'
import { analyticsService } from '../../services/adminServices'
import { teamsService } from '../../services/masterDataServices'
import { formatHours, formatPercent, isoDate } from '../../services/format'
import { statusLabel } from '../../config/ticketOptions'

const defaultRange = () => {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 29)
  return { from: isoDate(from), to: isoDate(to) }
}

const COUNT_COLUMNS = [{ key: 'name', label: 'Name' }, { key: 'count', label: 'Tickets', align: 'right' }]

/** UC-12 View analytics and model results. */
export default function AnalyticsPage() {
  const [tab, setTab] = useState('overview')
  const [range, setRange] = useState(defaultRange)
  const [teamId, setTeamId] = useState('')
  const teams = useLookup(teamsService)
  const filters = { ...range, teamId }

  return (
    <>
      <PageHeader title="Analytics" subtitle="Ticket volume, response times, SLA and AI model results" />
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <DateRangeFilter from={range.from} to={range.to} onChange={setRange}>
          <SelectFilter label="Team" value={teamId} options={teams} onChange={setTeamId} allLabel="All teams" />
        </DateRangeFilter>
      </Paper>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab value="overview" label="Tickets" />
          <Tab value="models" label="AI models" />
        </Tabs>
      </Box>
      {tab === 'overview' ? <Overview filters={filters} /> : <Models filters={filters} />}
    </>
  )
}

function Overview({ filters }) {
  const { data, loading, error } = useApiData(analyticsService.summary, filters)
  if (error) return <Alert severity="error">{error}</Alert>
  if (!data) return <LinearProgress />

  const empty = data.totalTickets === 0
  const byStatus = data.byStatus.map((s) => ({ name: statusLabel(s.name), count: s.count }))
  const perDay = data.perDay.map((d) => ({ date: d.date, created: d.created, closed: d.closed }))

  return (
    <Stack spacing={2}>
      {loading && <LinearProgress />}
      {empty && <Alert severity="info">No tickets were submitted in this date range.</Alert>}
      <Stack direction="row" useFlexGap spacing={2} sx={{ flexWrap: 'wrap' }}>
        <StatTile label="Tickets" value={data.totalTickets} hint={`${data.openTickets} open · ${data.closedTickets} closed`} />
        <StatTile label="Avg. first response" value={formatHours(data.averageFirstResponseHours)} hint="Until the first staff reply" />
        <StatTile label="Avg. resolution" value={formatHours(data.averageResolutionHours)} hint="Until closed" />
        <StatTile label="SLA breaches" value={data.slaBreaches} hint={`${formatPercent(data.slaBreachRate)} of tickets · ${data.responseSlaBreaches} late first replies`}
          tone={data.slaBreaches > 0 ? 'bad' : undefined} />
        <StatTile label="Needs triage" value={data.needsTriage} hint="Open, not classified" />
      </Stack>
      <ChartCard title="Tickets per day" subtitle="Created and closed" empty={empty} rows={perDay}
        columns={[{ key: 'date', label: 'Date' }, { key: 'created', label: 'Created', align: 'right' }, { key: 'closed', label: 'Closed', align: 'right' }]}>
        <DailyBars data={perDay} />
      </ChartCard>
      <Grid container spacing={2}>
        {[
          ['By category', data.byCategory],
          ['By priority', data.byUrgency],
          ['By team', data.byTeam],
          ['By status', byStatus],
        ].map(([title, rows]) => (
          <Grid key={title} size={{ xs: 12, md: 6 }}>
            <ChartCard title={title} rows={rows} columns={COUNT_COLUMNS} empty={empty} height={Math.max(160, rows.length * 40)}>
              <CountBars data={rows} />
            </ChartCard>
          </Grid>
        ))}
      </Grid>
    </Stack>
  )
}

function Models({ filters }) {
  const { data, error, reload } = useApiData(analyticsService.models, filters)
  if (error) return <Alert severity="error">{error}</Alert>
  if (!data) return <LinearProgress />

  const active = Object.fromEntries(data.activeModels.map((m) => [m.modelType, m]))
  const metric = (v) => (v === null || v === undefined ? 'not tested' : formatPercent(Number(v)))

  return (
    <Stack spacing={2}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Active models (test results)</Typography>
      <Stack direction="row" useFlexGap spacing={2} sx={{ flexWrap: 'wrap' }}>
        <StatTile label="Category accuracy" value={metric(active.Category?.accuracy)} hint={`F1 macro ${metric(active.Category?.f1Macro)} · ${active.Category?.version ?? '—'}`} />
        <StatTile label="Urgent recall" value={metric(active.Urgency?.urgentRecall)} hint={`Urgency model ${active.Urgency?.version ?? '—'}`} />
        <StatTile label="Top-3 answer hit rate" value={metric(active.Answer?.top3HitRate)} hint={`Answer model ${active.Answer?.version ?? '—'}`} />
      </Stack>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>In this date range</Typography>
      <Stack direction="row" useFlexGap spacing={2} sx={{ flexWrap: 'wrap' }}>
        <StatTile label="Routed by AI" value={data.classifiedTickets} hint={`${data.triagedTickets} sent to manual triage`} />
        <StatTile label="Live category accuracy" value={formatPercent(data.liveCategoryAccuracy)} hint={`${data.categoryCorrections} category · ${data.urgencyCorrections} priority corrections`} />
        <StatTile label="Suggestions" value={data.suggestions} hint={`${data.suggestionsWithAnswer} with an answer`} />
        <StatTile label="Rated useful" value={formatPercent(data.suggestionUsefulRate)} hint={`${data.feedbackCount} ratings`} />
      </Stack>
      <ModelRunsSection onChanged={reload} />
    </Stack>
  )
}
