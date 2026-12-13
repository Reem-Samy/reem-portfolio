import { useRef, type KeyboardEvent } from 'react'
import type { CockpitMode, SectionHeading } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import { usePinnedSteps } from '../usePinnedSteps'
import styles from './Cockpit.module.css'

interface CockpitProps {
  id: string
  heading: SectionHeading
  modes: CockpitMode[]
}

export function Cockpit({ id, heading, modes }: CockpitProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const { active, goTo } = usePinnedSteps(stageRef, modes.length, { perStep: 0.7, minWidth: 1024 })
  const current = modes[active]

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (active + (event.key === 'ArrowRight' ? 1 : -1) + modes.length) % modes.length
    goTo(next)
    event.currentTarget.querySelectorAll<HTMLButtonElement>('button')[next]?.focus()
  }

  return (
    <ShowcaseSection id={id} heading={heading} tone="deep" bleed>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.tabs} role="tablist" aria-label="Driving scenarios" onKeyDown={handleKeyDown}>
          {modes.map((mode, index) => (
            <button
              key={mode.name}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-selected={index === active}
              aria-controls={`${id}-panel`}
              tabIndex={index === active ? 0 : -1}
              className={styles.tab}
              onClick={() => goTo(index)}
            >
              <span className={styles.tabIndex}>{String(index + 1).padStart(2, '0')}</span>
              {mode.name}
            </button>
          ))}
        </div>

        <div className={styles.dash} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>
          <div className={styles.screen} data-screen="cluster">
            {modes.map((mode, index) => (
              <ShowcaseImg
                key={mode.cluster.src}
                image={mode.cluster}
                className={styles.layer}
                decorative={index !== active}
                sizes="(max-width: 1023px) 92vw, 46vw"
                style={{ opacity: index === active ? 1 : 0 }}
                dataAttr={index === active ? 'active' : undefined}
              />
            ))}
          </div>
          <div className={styles.screen} data-screen="center">
            {modes.map((mode, index) => (
              <ShowcaseImg
                key={mode.center.src}
                image={mode.center}
                className={styles.layer}
                decorative={index !== active}
                sizes="(max-width: 1023px) 92vw, 46vw"
                style={{ opacity: index === active ? 1 : 0 }}
                dataAttr={index === active ? 'active' : undefined}
              />
            ))}
          </div>
        </div>

        <div className={styles.info}>
          <p className={styles.counter} aria-hidden="true">
            <span>{String(active + 1).padStart(2, '0')}</span> / {String(modes.length).padStart(2, '0')}
          </p>
          <div aria-live="polite">
            <h3 className={styles.name}>{current.name}</h3>
            <p className={styles.detail}>{current.detail}</p>
          </div>
          <span className={styles.progress} aria-hidden="true" />
        </div>
      </div>
    </ShowcaseSection>
  )
}
