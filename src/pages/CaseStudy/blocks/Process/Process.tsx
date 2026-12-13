import { useCallback, useRef } from 'react'
import type { ProcessStep } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { PIN_QUERY, useMediaQuery } from '../../motion'
import { useHorizontalTrack } from '../../useHorizontalTrack'
import styles from './Process.module.css'

interface ProcessProps {
  steps: ProcessStep[]
}

export function Process({ steps }: ProcessProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLOListElement>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const pinned = useMediaQuery(PIN_QUERY)

  const onProgress = useCallback(
    (progress: number) => {
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${progress})`
      const reached = Math.floor(progress * steps.length * 0.999 + 0.35)
      rootRef.current?.querySelectorAll<HTMLElement>('[data-step]').forEach((card) => {
        card.dataset.on = String(Number(card.dataset.step) <= reached)
      })
    },
    [steps.length],
  )

  useHorizontalTrack(trackRef, stickyRef, railRef, onProgress)

  return (
    <div ref={rootRef} data-pinned={pinned}>
      <div ref={trackRef}>
        <div ref={stickyRef} className={styles.sticky}>
          <div className={styles.meter} aria-hidden="true">
            <span ref={fillRef} className={styles.fill} />
          </div>
          <div className={styles.viewport}>
            <ol ref={railRef} className={styles.rail}>
              {steps.map((step, index) => (
                <li key={step.title} className={styles.card} data-step={index} data-on={!pinned}>
                  <span className={styles.node} aria-hidden="true" />
                  <span className={styles.phase}>
                    <span className={styles.number}>{padIndex(index + 1)}</span>
                    {step.phase}
                  </span>
                  <h3 className={styles.title}>{step.title}</h3>
                  <p className={styles.detail}>{step.detail}</p>
                  <ul className={styles.outputs} aria-label="Outputs">
                    {step.outputs.map((output) => (
                      <li key={output}>{output}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
