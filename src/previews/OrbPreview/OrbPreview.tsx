import { useRef, useState } from 'react'
import { GlossyOrb, type GlossyOrbHandle } from '../../components/GlossyOrb/GlossyOrb'
import styles from './OrbPreview.module.css'

/**
 * Inspection page for the glass orb: the model centred on the
 * site's #0A0820 background, with play/pause for the slow rotation and a
 * camera reset. Drag to rotate in any direction, scroll or pinch to zoom.
 */
export function OrbPreview() {
  const modelRef = useRef<GlossyOrbHandle>(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [unavailable, setUnavailable] = useState(false)

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Glass Orb</h1>
        <p className={styles.subtitle}>3D object preview</p>
      </header>

      <div className={styles.stage}>
        {unavailable ? (
          <p className={styles.fallback}>
            WebGL isn’t available in this browser, so the 3D object can’t be shown.
          </p>
        ) : (
          <GlossyOrb ref={modelRef} autoRotate={playing} onUnavailable={() => setUnavailable(true)} />
        )}
      </div>

      <div className={styles.toolbar} role="toolbar" aria-label="Preview controls">
        <button
          type="button"
          className={styles.button}
          aria-pressed={playing}
          onClick={() => setPlaying((value) => !value)}
        >
          {playing ? (
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <rect x="5" y="4" width="3.2" height="12" rx="1" fill="currentColor" />
              <rect x="11.8" y="4" width="3.2" height="12" rx="1" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path
                d="M6 4.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L7.2 3.5a.8.8 0 0 0-1.2.7z"
                fill="currentColor"
              />
            </svg>
          )}
          {playing ? 'Pause rotation' : 'Play rotation'}
        </button>
        <button type="button" className={styles.button} onClick={() => modelRef.current?.resetView()}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path
              d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3.2h3.2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Reset view
        </button>
      </div>

      <p className={styles.hint}>Drag to rotate · Scroll or pinch to zoom · Arrow keys and +/− work too</p>
    </main>
  )
}
