import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { buildResume, fetchResumeRemote } from '../../../services/resume'
import type { GlobeLabelNode } from './globeMarkers'
import type { GlobeHandle } from './globeScene'
import { globeLabels } from './globeLabels'
import styles from './SentGlobe.module.css'

interface SentGlobeProps {
  handleRef: RefObject<GlobeHandle | null>
}

function collectNodes(layer: HTMLElement | null): GlobeLabelNode[] {
  if (!layer) return []
  return Array.from(layer.querySelectorAll<HTMLElement>('[data-globe-label]'), (root) => ({
    root,
    dot: root.querySelector<HTMLElement>('[data-globe-dot]')!,
    pill: root.querySelector<HTMLElement>('[data-globe-pill]')!,
  }))
}

export function SentGlobe({ handleRef }: SentGlobeProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const remote = useAsyncData(fetchResumeRemote, 'resume-remote')
  const labels = useMemo(() => globeLabels(buildResume(remote.status === 'ready' ? remote.data : null)), [remote.status, remote.data])

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    let disposed = false
    let handle: GlobeHandle | null = null
    import('./globeScene')
      .then(({ createGlobe }) => {
        if (disposed) return
        handle = createGlobe(canvas, host)
        handle.setLabels(collectNodes(layerRef.current))
        handleRef.current = handle
      })
      .catch(() => {
        if (!disposed) host.hidden = true
      })
    return () => {
      disposed = true
      handle?.dispose()
      handleRef.current = null
    }
  }, [handleRef])

  useLayoutEffect(() => {
    handleRef.current?.setLabels(collectNodes(layerRef.current))
  }, [handleRef, labels])

  return (
    <div ref={hostRef} className={styles.globe} data-sent="globe" data-cursor="Drag" aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div ref={layerRef} className={styles.layer}>
        {labels.map((label) => (
          <span key={`${label.kind}-${label.text}`} className={styles.label} data-globe-label>
            <span className={styles.dot} data-globe-dot />
            <span className={styles.pill} data-kind={label.kind} data-cursor="" data-globe-pill>
              {label.text}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
