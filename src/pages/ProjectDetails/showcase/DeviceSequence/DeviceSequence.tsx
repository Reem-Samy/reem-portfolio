import { useRef, type CSSProperties } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import { usePinnedSteps } from '../usePinnedSteps'
import styles from './DeviceSequence.module.css'

interface DeviceSequenceProps {
  id: string
  heading: SectionHeading
  device: 'watch' | 'landscape' | 'tablet'
  screens: ShowcaseImage[]
}

export function DeviceSequence({ id, heading, device, screens }: DeviceSequenceProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const { active, goTo } = usePinnedSteps(stageRef, screens.length, { perStep: screens.length > 6 ? 0.45 : 0.6 })
  const first = screens[0]
  const ratio = device === 'watch' ? 560 / 668 : first.width / first.height

  return (
    <ShowcaseSection id={id} heading={heading} bleed>
      <div
        ref={stageRef}
        className={styles.stage}
        data-device={device}
        style={{ '--ratio': ratio } as CSSProperties}
      >
        <div className={styles.deviceArea}>
          <div className={styles.device}>
            {device === 'watch' && (
              <>
                <span className={styles.strap} data-side="top" aria-hidden="true" />
                <span className={styles.strap} data-side="bottom" aria-hidden="true" />
                <span className={styles.crown} aria-hidden="true" />
                <span className={styles.button} aria-hidden="true" />
              </>
            )}
            {device === 'landscape' && (
              <span className={styles.island} aria-hidden="true">
                <span className={styles.lens} />
              </span>
            )}
            {device === 'tablet' && (
              <>
                <span className={styles.cradle} aria-hidden="true" />
                <span className={styles.dock} aria-hidden="true" />
                <span className={styles.tabletCamera} aria-hidden="true" />
              </>
            )}
            <div className={styles.screen}>
              {screens.map((screen, index) => {
                const tall = screen.height / screen.width > 1.12 / ratio
                return (
                  <div
                    key={screen.src}
                    className={styles.layer}
                    data-active={index === active || undefined}
                    data-tall={tall || undefined}
                    aria-hidden={index !== active}
                  >
                    <ShowcaseImg
                      image={screen}
                      className={styles.image}
                      decorative={index !== active}
                      sizes={device === 'watch' ? '360px' : '(max-width: 768px) 92vw, 55vw'}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <ol className={styles.steps}>
          {screens.map((screen, index) => (
            <li key={screen.src}>
              <button
                type="button"
                className={styles.step}
                aria-current={index === active ? 'step' : undefined}
                onClick={() => goTo(index)}
              >
                <span className={styles.stepIndex}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.stepName}>{screen.caption}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </ShowcaseSection>
  )
}
