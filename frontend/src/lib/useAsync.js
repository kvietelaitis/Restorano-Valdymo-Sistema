import { useCallback, useEffect, useState } from 'react'

/** Runs an async loader on mount / when deps change; exposes data, error, loading and reload(). */
export function useAsync(loader, deps = [], { pollMs } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps)

  const reload = useCallback(async (silent = false) => {
    if (!silent) setState((s) => ({ ...s, loading: true }))
    try {
      const data = await run()
      setState({ data, error: null, loading: false })
    } catch (error) {
      setState((s) => ({ ...s, error, loading: false }))
    }
  }, [run])

  useEffect(() => {
    reload()
    if (!pollMs) return
    const t = setInterval(() => reload(true), pollMs)
    return () => clearInterval(t)
  }, [reload, pollMs])

  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) }
}
