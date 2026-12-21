import { useState } from 'react'
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, LinearProgress, MenuItem,
  Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import useApiData from '../../hooks/useApiData'
import useForm from '../../hooks/useForm'
import useNotification from '../../context/useNotification'
import { modelRunsService } from '../../services/adminServices'
import { parseApiError } from '../../services/apiClient'
import { formatDate, formatPercent } from '../../services/format'
import { required } from '../../services/validators'
import { MODEL_TYPES } from '../../config/ticketOptions'

const metric = (v) => (v === null || v === undefined ? '—' : formatPercent(Number(v)))

/** Model versions with their test results; one active version per type. */
export default function ModelRunsSection({ onChanged }) {
  const { notify } = useNotification()
  const { data: runs, loading, error, reload } = useApiData(modelRunsService.list, null, [])
  const [adding, setAdding] = useState(false)
  const [busy, setBusy] = useState(false)

  const activate = async (run) => {
    setBusy(true)
    try {
      await modelRunsService.activate(run.id)
      notify(`${run.modelType} model ${run.version} is now active.`)
      reload()
      onChanged?.()
    } catch (err) {
      notify(parseApiError(err).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Paper variant="outlined">
      <Stack direction="row" sx={{ p: 2, justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Model versions</Typography>
          <Typography variant="caption" color="text.secondary">Test results registered for each trained model</Typography>
        </Box>
        <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setAdding(true)}>Register model</Button>
      </Stack>
      {loading && <LinearProgress />}
      {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Type</TableCell>
              <TableCell>Version</TableCell>
              <TableCell>Trained</TableCell>
              <TableCell align="right">Test size</TableCell>
              <TableCell align="right">Accuracy</TableCell>
              <TableCell align="right">F1 macro</TableCell>
              <TableCell align="right">Urgent recall</TableCell>
              <TableCell align="right">Top-3 hit</TableCell>
              <TableCell align="right">Used</TableCell>
              <TableCell align="right">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.modelType}</TableCell>
                <TableCell>{r.version}</TableCell>
                <TableCell>{formatDate(r.trainedAt)}</TableCell>
                <TableCell align="right">{r.testSize}</TableCell>
                <TableCell align="right">{metric(r.accuracy)}</TableCell>
                <TableCell align="right">{metric(r.f1Macro)}</TableCell>
                <TableCell align="right">{metric(r.urgentRecall)}</TableCell>
                <TableCell align="right">{metric(r.top3HitRate)}</TableCell>
                <TableCell align="right">{r.predictionCount + r.suggestionCount}</TableCell>
                <TableCell align="right">
                  {r.isActive ? <Chip size="small" color="success" label="Active" />
                    : <Button size="small" onClick={() => activate(r)} disabled={busy}>Activate</Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <RegisterModelDialog open={adding} onClose={() => setAdding(false)}
        onSaved={(run) => { setAdding(false); notify(`${run.modelType} model ${run.version} registered.`); reload(); onChanged?.() }} />
    </Paper>
  )
}

const EMPTY = { modelType: 'Category', version: '', trainedAt: '', testSize: '', accuracy: '', f1Macro: '', urgentRecall: '', top3HitRate: '', activate: true }
const toRate = (v) => (v === '' ? null : Number(v))
const rate = (v) => (v === '' || (Number(v) >= 0 && Number(v) <= 1) ? undefined : 'Enter a value between 0 and 1.')

function RegisterModelDialog({ open, onClose, onSaved }) {
  const { values, setValues, formError, submitting, handleSubmit, field } = useForm(EMPTY, {
    validate: (v) => ({
      version: required(v.version, 'Version'),
      trainedAt: required(v.trainedAt, 'Training date'),
      accuracy: rate(v.accuracy), f1Macro: rate(v.f1Macro), urgentRecall: rate(v.urgentRecall), top3HitRate: rate(v.top3HitRate),
    }),
    submit: async (v) => {
      const run = await modelRunsService.create({
        modelType: v.modelType, version: v.version.trim(), trainedAt: new Date(v.trainedAt).toISOString(), testSize: Number(v.testSize || 0),
        accuracy: toRate(v.accuracy), f1Macro: toRate(v.f1Macro), urgentRecall: toRate(v.urgentRecall), top3HitRate: toRate(v.top3HitRate),
        activate: v.activate,
      })
      setValues(EMPTY)
      onSaved(run)
    },
  })

  const metricsByType = {
    Category: [['accuracy', 'Accuracy (0-1)'], ['f1Macro', 'F1 macro (0-1)']],
    Urgency: [['urgentRecall', 'Urgent recall (0-1)']],
    Answer: [['top3HitRate', 'Top-3 hit rate (0-1)']],
  }

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>Register a model version</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Stack direction="row" spacing={2}>
              <TextField select label="Model" {...field('modelType')}>
                {MODEL_TYPES.map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
              </TextField>
              <TextField label="Version" {...field('version')} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField type="date" label="Trained on" {...field('trainedAt')} slotProps={{ inputLabel: { shrink: true } }} />
              <TextField type="number" label="Test size" {...field('testSize')} />
            </Stack>
            <Stack direction="row" spacing={2}>
              {metricsByType[values.modelType].map(([name, label]) => (
                <TextField key={name} type="number" label={label} {...field(name)} slotProps={{ htmlInput: { step: 0.01, min: 0, max: 1 } }} />
              ))}
            </Stack>
            <FormControlLabel label="Make it the active version"
              control={<Switch checked={values.activate} onChange={(e) => setValues((c) => ({ ...c, activate: e.target.checked }))} />} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>Register</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
