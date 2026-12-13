import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import type { FlowStep, SectionHeading } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './FlowMap.module.css'

gsap.registerPlugin(ScrollTrigger)

interface FlowMapProps {
  id: string
  heading: SectionHeading
  steps: FlowStep[]
}

export function FlowMap({ id, heading, steps }: FlowMapProps) {
  const trackRef = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const line = track.querySelector('[data-flow="line"]')
      const nodes = gsap.utils.toArray<HTMLElement>('[data-flow="node"]', track)
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: track, start: 'top 80%', end: 'bottom 55%', scrub: 0.7 },
      })
      if (line) timeline.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
      nodes.forEach((node, index) => {
        const at = (index / Math.max(1, nodes.length)) * 0.9
        timeline.fromTo(node, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power2.out' }, at)
      })
    })
    return () => mm.revert()
  }, [steps.length])

  return (
    <ShowcaseSection id={id} heading={heading}>
      <div className={styles.scroller} data-lenis-prevent-touch>
        <ol ref={trackRef} className={styles.track} style={{ '--count': steps.length } as CSSProperties}>
          <span className={styles.line} data-flow="line" aria-hidden="true" />
          {steps.map((step, index) => (
            <li key={step.label} className={styles.node} data-flow="node">
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
              {step.image ? (
                <span
                  className={styles.thumb}
                  data-device={step.image.device || undefined}
                  style={{ '--ratio': step.image.width / step.image.height } as CSSProperties}
                >
                  <ShowcaseImg image={step.image} decorative sizes="(max-width: 768px) 45vw, 18vw" />
                </span>
              ) : (
                <span aria-hidden="true" />
              )}
              <span className={styles.label}>{step.label}</span>
              {step.detail && <span className={styles.detail}>{step.detail}</span>}
            </li>
          ))}
        </ol>
      </div>
    </ShowcaseSection>
  )
}
