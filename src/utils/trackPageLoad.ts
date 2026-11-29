/**
 * Tracks the real loading progress of the page: web fonts, the window `load`
 * event, and any extra image URLs. Calls `onProgress` with a value from 0 to 1
 * each time one of them settles. Failed assets count as settled so a broken
 * URL never blocks the site.
 *
 * @returns A cleanup function that stops further progress reports.
 */
export function trackPageLoad(
  assetUrls: readonly string[],
  maxWaitMs: number,
  onProgress: (progress: number) => void,
): () => void {
  let cancelled = false
  let settledCount = 0

  const report = (progress: number) => {
    if (!cancelled) {
      onProgress(progress)
    }
  }

  const tasks: Promise<unknown>[] = [
    document.fonts.ready,
    whenWindowLoaded(),
    ...assetUrls.map(preloadImage),
  ]

  const settle = () => {
    settledCount += 1
    report(settledCount / tasks.length)
  }

  tasks.forEach((task) => {
    void task.then(settle, settle)
  })

  const safetyTimer = window.setTimeout(() => report(1), maxWaitMs)

  return () => {
    cancelled = true
    window.clearTimeout(safetyTimer)
  }
}

function whenWindowLoaded(): Promise<void> {
  if (document.readyState === 'complete') {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    window.addEventListener('load', () => resolve(), { once: true })
  })
}

function preloadImage(url: string): Promise<void> {
  const image = new Image()
  image.decoding = 'async'
  image.src = url
  return image.decode()
}
