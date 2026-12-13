import { useState, type KeyboardEvent } from 'react'
import type { SectionHeading, UiState } from '../../../../data/showcase/types'
import { BrowserFrame } from '../DeviceFrames/DeviceFrames'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './StateSwitcher.module.css'

interface StateSwitcherProps {
  id: string
  heading: SectionHeading
  states: UiState[]
  address: string
}

export function StateSwitcher({ id, heading, states, address }: StateSwitcherProps) {
  const [active, setActive] = useState(0)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (active + (event.key === 'ArrowRight' ? 1 : -1) + states.length) % states.length
    setActive(next)
    event.currentTarget.querySelectorAll<HTMLButtonElement>('button')[next]?.focus()
  }

  return (
    <ShowcaseSection id={id} heading={heading} tone="deep">
      <div className={styles.layout}>
        <div className={styles.tabs} role="tablist" aria-label="Interface states" onKeyDown={handleKeyDown}>
          {states.map((state, index) => (
            <button
              key={state.label}
              type="button"
              role="tab"
              id={`${id}-state-${index}`}
              aria-selected={index === active}
              aria-controls={`${id}-state-panel`}
              tabIndex={index === active ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(index)}
              data-reveal="fade"
            >
              <span className={styles.tabIndex}>{String(index + 1).padStart(2, '0')}</span>
              <span className={styles.tabText}>
                <span className={styles.tabLabel}>{state.label}</span>
                <span className={styles.tabDetail}>{state.detail}</span>
              </span>
            </button>
          ))}
        </div>
        <div id={`${id}-state-panel`} role="tabpanel" aria-labelledby={`${id}-state-${active}`} data-reveal="fade">
          <BrowserFrame address={`${address} / ${states[active].label.toLowerCase()}`}>
            <div className={styles.stack}>
              {states.map((state, index) => (
                <ShowcaseImg
                  key={state.image.src}
                  image={state.image}
                  className={styles.layer}
                  decorative={index !== active}
                  sizes="(max-width: 1023px) 92vw, 62vw"
                  dataAttr={index === active ? 'active' : undefined}
                />
              ))}
            </div>
          </BrowserFrame>
        </div>
      </div>
    </ShowcaseSection>
  )
}
