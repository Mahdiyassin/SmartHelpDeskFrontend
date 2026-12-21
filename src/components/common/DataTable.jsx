import { Box, IconButton, LinearProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'

/**
 * Simple table. columns: [{ field, header, render?(row), align? }].
 * onEdit / onDelete add the action buttons (hidden when not given).
 */
export default function DataTable({ columns, rows, loading, emptyText = 'No records.', onEdit, onDelete, getRowLabel = (row) => row.name }) {
  const hasActions = !!(onEdit || onDelete)

  return (
    <Paper variant="outlined">
      {loading && <LinearProgress />}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => <TableCell key={column.field} align={column.align}>{column.header}</TableCell>)}
              {hasActions && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} hover>
                {columns.map((column) => (
                  <TableCell key={column.field} align={column.align}>
                    {column.render ? column.render(row) : (row[column.field] ?? '—')}
                  </TableCell>
                ))}
                {hasActions && (
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {onEdit && (
                      <Tooltip title="Edit">
                        <IconButton onClick={() => onEdit(row)} aria-label={`Edit ${getRowLabel(row)}`}><EditOutlinedIcon /></IconButton>
                      </Tooltip>
                    )}
                    {onDelete && (
                      <Tooltip title="Delete">
                        <IconButton color="error" onClick={() => onDelete(row)} aria-label={`Delete ${getRowLabel(row)}`}><DeleteOutlinedIcon /></IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + (hasActions ? 1 : 0)}>
                  <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>{emptyText}</Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}
