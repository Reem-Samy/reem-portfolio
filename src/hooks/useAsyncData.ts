import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading'; data?: undefined; error?: undefined }
  | { status: 'error'; data?: undefined; error: Error }
  | { status: 'ready'; data: T; error?: undefined }

export function useAsyncData<T>(loader: (signal: AbortSignal) => Promise<T>, key: string) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ token: string; state: AsyncState<T> } | null>(null)
  const token = `${key}#${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ token, state: { status: 'ready', data } })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const reason = error instanceof Error ? error : new Error(String(error))
        setResult({ token, state: { status: 'error', error: reason } })
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  const state: AsyncState<T> = result?.token === token ? result.state : { status: 'loading' }
  return { ...state, retry }
}
