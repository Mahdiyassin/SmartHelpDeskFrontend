import { useCallback, useEffect, useState } from 'react'
import { parseApiError } from '../services/apiClient'

/**
 * Loads one object from the API (a ticket, a summary…) and reloads it when "params" change or reload() is called.
 * setData replaces it with what an action returned (e.g. the updated ticket), without another request.
 */
export default function useApiData(load, params, initialData = null) {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify({ params, reloadKey })
  const [response, setResponse] = useState({ key: null, data: initialData, error: null, status: null })

  useEffect(() => {
    let active = true
    load(params)
      .then((data) => active && setResponse({ key: requestKey, data, error: null, status: 200 }))
      .catch((err) => {
        if (!active) return
        const apiError = parseApiError(err)
        setResponse((current) => ({ ...current, key: requestKey, error: apiError.message, status: apiError.status }))
      })
    return () => { active = false }
    // requestKey covers params and reloadKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, load])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])
  const setData = useCallback((data) => setResponse((current) => ({ ...current, data, error: null })), [])

  return { data: response.data, loading: response.key !== requestKey, error: response.error, status: response.status, reload, setData }
}
