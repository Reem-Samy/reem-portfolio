import { gsap } from 'gsap'
import { useLayoutEffect, useRef, useState } from 'react'
import type { NeedLink } from '../../../../data/caseStudies/types'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Needs.module.css'

interface NeedsProps {
  features: string[]
  links: NeedLink[]
}

interface Curve {
  need: number
  feature: number
  d: string
}

export function Needs({ features, links }: NeedsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const [curves, setCurves] = useState<Curve[]>([])
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [focus, setFocus] = useState<number | null>(null)

  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return
    const measure = () => {
      const needs = board.querySelectorAll<HTMLElement>('[data-need]')
      const outputs = board.querySelectorAll<HTMLElement>('[data-feature]')
      const next: Curve[] = []
      links.forEach((link, needIndex) => {
        const from = needs[needIndex]
        if (!from) return
        const x1 = from.offsetLeft + from.offsetWidth
        const y1 = from.offsetTop + from.offsetHeight / 2
        link.features.forEach((featureIndex) => {
          const to = outputs[featureIndex]
          if (!to) return
          const x2 = to.offsetLeft
          const y2 = to.offsetTop + to.offsetHeight / 2
          const bend = (x2 - x1) * 0.5
          next.push({
            need: needIndex,
            feature: featureIndex,
            d: `M ${x1} ${y1} C ${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`,
          })
        })
      })
      setCurves(next)
      setSize({ width: board.offsetWidth, height: board.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    return () => observer.disconnect()
  }, [links, features])

  useMotion(
    rootRef,
    (mm, root) => {
      if (curves.length === 0) return
      mm.add(`${MOTION_QUERY} and (min-width: 768px)`, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root, start: 'top 70%', end: 'bottom 70%', scrub: true } })
          .fromTo('[data-need]', { x: -30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.1 })
          .fromTo('[data-curve]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.06, ease: 'none' }, 0.2)
          .fromTo('[data-feature]', { x: 30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.08 }, 0.35)
      })
    },
    [curves.length],
  )

  const related = (featureIndex: number) => focus !== null && links[focus]?.features.includes(featureIndex)

  return (
    <div ref={rootRef} className="container">
      <div ref={boardRef} className={styles.board} data-focus={focus !== null}>
        <svg
          className={styles.curves}
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width || 1} ${size.height || 1}`}
          aria-hidden="true"
        >
          {curves.map((curve) => (
            <path
              key={`${curve.need}-${curve.feature}`}
              d={curve.d}
              pathLength={1}
              className={styles.curve}
              data-curve
              data-active={focus === curve.need}
            />
          ))}
        </svg>
        <div className={styles.column}>
          <p className={styles.heading}>What people need</p>
          <ul className={styles.list}>
            {links.map((link, index) => (
              <li key={link.need}>
                <button
                  type="button"
                  className={styles.need}
                  data-need={index}
                  data-active={focus === index}
                  onPointerEnter={() => setFocus(index)}
                  onPointerLeave={() => setFocus(null)}
                  onFocus={() => setFocus(index)}
                  onBlur={() => setFocus(null)}
                >
                  {link.need}
                </button>
                <ul className={styles.inline} aria-label="Answered by">
                  {link.features.map((featureIndex) => (
                    <li key={featureIndex}>{features[featureIndex]}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${styles.column} ${styles.outputs}`} aria-hidden="true">
          <p className={styles.heading}>How the design answers</p>
          <ul className={styles.list}>
            {features.map((feature, index) => (
              <li key={feature} className={styles.feature} data-feature={index} data-active={related(index)}>
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
