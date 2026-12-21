import { useEffect } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import useForm from '../../hooks/useForm'
import useLookup from '../../hooks/useLookup'
import { categoriesService } from '../../services/masterDataServices'
import { kbArticlesService } from '../../services/adminServices'
import { maxLength, required } from '../../services/validators'

const EMPTY = { categoryId: '', title: '', sourceUrl: '', body: '' }
const URL_REGEX = /^https?:\/\/\S+\.\S+/

/** UC-10: add or edit an article (official source URL required); saving re-indexes its passages. */
export default function KbArticleDialog({ open, article, onClose, onSaved }) {
  const categories = useLookup(categoriesService)
  const { setValues, setFormError, formError, submitting, handleSubmit, field } = useForm(EMPTY, {
    validate: (v) => ({
      categoryId: !v.categoryId ? 'Select a category.' : undefined,
      title: required(v.title, 'Title') || maxLength(v.title, 200, 'Title'),
      sourceUrl: required(v.sourceUrl, 'Source URL') || (!URL_REGEX.test(v.sourceUrl.trim()) ? 'Enter a full link starting with https://' : undefined),
      body: required(v.body, 'Text'),
    }),
    submit: async (v) => {
      const input = { categoryId: Number(v.categoryId), title: v.title.trim(), sourceUrl: v.sourceUrl.trim(), body: v.body.trim() }
      const saved = article ? await kbArticlesService.update(article.id, input) : await kbArticlesService.create(input)
      onSaved(saved, !article)
    },
  })

  useEffect(() => {
    if (open) {
      setValues(article ? { categoryId: article.categoryId, title: article.title, sourceUrl: article.sourceUrl, body: article.body } : EMPTY)
      setFormError(null)
    }
  }, [open, article, setValues, setFormError])

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{article ? `Edit article (version ${article.version})` : 'Add article'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1} sx={{ pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Title" autoFocus {...field('title')} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField select label="Category" {...field('categoryId')} sx={{ minWidth: 220 }}>
                {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
              </TextField>
              <TextField label="Official source URL" placeholder="https://…" {...field('sourceUrl')} />
            </Stack>
            <TextField label="Text" multiline minRows={10} {...field('body')}
              helperText={field('body').helperText.trim() || 'Separate paragraphs with a blank line; each paragraph becomes a searchable passage.'} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>{submitting ? 'Saving and indexing…' : 'Save'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
