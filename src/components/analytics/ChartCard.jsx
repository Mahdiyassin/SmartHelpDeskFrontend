import { useState } from 'react'
import { Box, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import BarChartIcon from '@mui/icons-material/BarChart'
import TableRowsOutlinedIcon from '@mui/icons-material/TableRowsOutlined'

/**
 * A chart with a title and a "table" view of the same data (accessibility: values are never color-only).
 * columns: [{ key, label }] for the table; rows: the chart data.
 */
export default function ChartCard({ title, subtitle, rows, columns, empty, height = 280, children }) {
  const [view, setView] = useState('chart')

  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{title}</Typography>
          {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
        </Box>
        <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, v) => v && setView(v)} aria-label={`${title} view`}>
          <ToggleButton value="chart" aria-label="Chart"><BarChartIcon fontSize="small" /></ToggleButton>
          <ToggleButton value="table" aria-label="Table"><TableRowsOutlinedIcon fontSize="small" /></ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {empty ? (
        // UC-12 2a: no data in the range
        <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary' }}>
          No data in this date range.
        </Box>
      ) : view === 'chart' ? (
        <Box sx={{ height }}>{children}</Box>
      ) : (
        <Box sx={{ maxHeight: height, overflow: 'auto' }}>
          <Table size="small">
            <TableHead><TableRow>{columns.map((c) => <TableCell key={c.key} align={c.align}>{c.label}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {rows.map((row, i) => (
                <TableRow key={i}>{columns.map((c) => <TableCell key={c.key} align={c.align}>{row[c.key]}</TableCell>)}</TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Paper>
  )
}
