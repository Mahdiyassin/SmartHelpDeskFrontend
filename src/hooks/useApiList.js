import { useCallback, useEffect, useState } from 'react'
import { parseApiError } from '../services/apiClient'

/**
 * Loads a list from the API and reloads it when "params" change or reload() is called.
 * Returns { items, loading, error, reload }.
 */
export default function useApiList(load, params) {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify({ params, reloadKey })
  const [response, setResponse] = useState({ key: null, items: [], error: null })

  useEffect(() => {
    let active = true
    load(params)
      .then((items) => active && setResponse({ key: requestKey, items, error: null }))
      .catch((err) => active && setResponse((current) => ({ ...current, key: requestKey, error: parseApiError(err).message })))
    return () => { active = false }
    // requestKey covers params and reloadKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, load])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  return { items: response.items, loading: response.key !== requestKey, error: response.error, reload }
}
