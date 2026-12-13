import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import type { ShowroomStation } from '../../../data/gallery/showroom'
import type { ExploreState } from '../scene/showroomScene'
import styles from './ExploreDock.module.css'

interface ExploreDockProps {
  station: ShowroomStation | null
  state: ExploreState | null
  onBack: () => void
  onStep: (direction: 1 | -1) => void
  onGoTo: (index: number) => void
  onView: (index: number) => void
}

const pad = (value: number) => String(value).padStart(2, '0')

function hintFor(station: ShowroomStation, scrollable: boolean) {
  if (station.device === 'model') return 'Drag to rotate · Scroll or pinch to zoom'
  if (station.device === 'prints') return 'Scroll or use the arrows to move between prints'
  if (scrollable) return 'Scroll to read the page · Keep scrolling for the next screen'
  return 'Scroll or use the arrows to change the screen'
}

export function ExploreDock({ station, state, onBack, onStep, onGoTo, onView }: ExploreDockProps) {
  const backRef = useRef<HTMLButtonElement>(null)
  const open = station !== null
  const slug = station?.slug ?? null

  useEffect(() => {
    if (open) backRef.current?.focus({ preventScroll: true })
  }, [open, slug])

  const views = station?.model?.views ?? []
  const count = state?.count ?? 0
  const index = state?.index ?? 0
  const scrollable = state?.scroll !== null && state?.scroll !== undefined

  return (
    <div className={styles.dock} data-open={open} inert={!open}>
      <div className={styles.top}>
        <button ref={backRef} type="button" className={styles.back} onClick={onBack}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 12H5M11 6l-6 6 6 6" />
          </svg>
          Back to showroom
          <kbd className={styles.kbd}>Esc</kbd>
        </button>
        {station && (
          <div key={station.slug} className={styles.badge} role="status">
            <span className={styles.pulse} aria-hidden="true" />
            <span className={styles.mode}>Exploring {station.device === 'model' ? 'model' : station.device === 'prints' ? 'prints' : 'device'}</span>
            <span className={styles.project}>{station.title}</span>
          </div>
        )}
        {station && (
          <Link to={ROUTES.project(station.slug)} className={styles.details}>
            View project details
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M8.5 7H17v8.5" />
            </svg>
          </Link>
        )}
      </div>

      {station && (
        <div className={styles.bottom}>
          {station.device === 'model' ? (
            <div className={styles.views} role="group" aria-label="Viewing angles">
              {views.map((view, viewIndex) => (
                <button key={view.label} type="button" className={styles.chip} onClick={() => onView(viewIndex)}>
                  {view.label}
                </button>
              ))}
            </div>
          ) : (
            count > 0 && (
              <div className={styles.navigator}>
                <button type="button" className={styles.round} onClick={() => onStep(-1)} disabled={index === 0} aria-label="Previous screen">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <div className={styles.readout} aria-live="polite">
                  <p className={styles.counter}>
                    <span key={index} className={styles.current}>
                      {pad(index + 1)}
                    </span>
                    <span className={styles.total}>/ {pad(count)}</span>
                  </p>
                  <p key={state?.label} className={styles.label}>
                    {state?.label}
                  </p>
                  <ol className={styles.dots}>
                    {Array.from({ length: count }, (_, dot) => (
                      <li key={dot}>
                        <button
                          type="button"
                          className={styles.dot}
                          data-active={dot === index}
                          aria-label={`Show ${station.screens[dot]?.label ?? `item ${dot + 1}`}`}
                          aria-current={dot === index ? 'true' : undefined}
                          onClick={() => onGoTo(dot)}
                        />
                      </li>
                    ))}
                  </ol>
                </div>
                <button type="button" className={styles.round} onClick={() => onStep(1)} disabled={index >= count - 1} aria-label="Next screen">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )
          )}
          {scrollable && (
            <span className={styles.gauge} style={{ '--scroll': state?.scroll ?? 0 } as CSSProperties} aria-hidden="true" />
          )}
          <p className={styles.hint}>{hintFor(station, scrollable)}</p>
        </div>
      )}
    </div>
  )
}
