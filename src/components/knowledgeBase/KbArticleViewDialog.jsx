import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Link, Paper, Stack, Typography } from '@mui/material'
import { formatDateTime } from '../../services/format'

/** Read an article and see how it was split into passages for the AI. */
export default function KbArticleViewDialog({ article, onClose }) {
  return (
    <Dialog open={!!article} onClose={onClose} maxWidth="md" fullWidth>
      {article && (
        <>
          <DialogTitle>{article.title}</DialogTitle>
          <DialogContent>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                <Chip size="small" label={article.categoryName} />
                <Chip size="small" label={article.status} color={article.status === 'Active' ? 'success' : 'default'} variant="outlined" />
                <Chip size="small" label={`version ${article.version}`} variant="outlined" />
                <Link href={article.sourceUrl} target="_blank" rel="noopener noreferrer">{article.sourceUrl}</Link>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                By {article.authorName} · updated {formatDateTime(article.updatedAt ?? article.createdAt)}
              </Typography>
              <Typography variant="subtitle2">{article.passages.length} indexed passages</Typography>
              {article.passages.map((p) => (
                <Paper key={p.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Typography variant="caption" color="text.secondary">Passage {p.passageNo}</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{p.text}</Typography>
                </Paper>
              ))}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={onClose}>Close</Button></DialogActions>
        </>
      )}
    </Dialog>
  )
}
