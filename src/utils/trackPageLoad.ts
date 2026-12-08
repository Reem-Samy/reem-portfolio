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
