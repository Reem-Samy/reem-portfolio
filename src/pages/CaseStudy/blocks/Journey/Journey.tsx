import { gsap } from 'gsap'
import { useCallback, useRef, type CSSProperties } from 'react'
import type { JourneyStage } from '../../../../data/caseStudies/types'
import { padIndex } from '../../../ProjectDetails/projectFormat'
import { MOTION_QUERY, PIN_QUERY, useMediaQuery, useMotion } from '../../motion'
import { useHorizontalTrack } from '../../useHorizontalTrack'
import styles from './Journey.module.css'

interface JourneyProps {
  curve: string
  stages: JourneyStage[]
}

const levelY = (level: number) => 50 - Math.max(-2, Math.min(2, level)) * 20

function curvePath(stages: JourneyStage[]) {
  return stages
    .map((stage, index) => {
      const x = index * 100 + 50
      const y = levelY(stage.level)
      if (index === 0) return `M 0 ${y} L ${x} ${y}`
      const px = x - 100
      return `C ${px + 50} ${levelY(stages[index - 1].level)} ${x - 50} ${y} ${x} ${y}`
    })
    .concat(`L ${stages.length * 100} ${levelY(stages[stages.length - 1].level)}`)
    .join(' ')
}

export function Journey({ curve, stages }: JourneyProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const pinned = useMediaQuery(PIN_QUERY)

  const onProgress = useCallback(
    (progress: number) => {
      const path = pathRef.current
      if (path) path.style.strokeDashoffset = String(1 - Math.min(1, progress * 1.08))
      const root = rootRef.current
      if (!root) return
      const reached = Math.floor(progress * stages.length * 1.02)
      root.querySelectorAll<HTMLElement>('[data-stage]').forEach((cell) => {
        cell.dataset.on = String(Number(cell.dataset.stage) <= reached)
      })
    },
    [stages.length],
  )

  useHorizontalTrack(trackRef, stickyRef, railRef, onProgress)

  useMotion(
    rootRef,
    (mm, root) => {
      mm.add(`${MOTION_QUERY} and (max-width: 1023.98px)`, () => {
        gsap.fromTo(
          pathRef.current,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top 75%', end: 'bottom 60%', scrub: true },
          },
        )
      })
    },
    [stages.length],
  )

  const columns = { '--stages': stages.length } as CSSProperties

  return (
    <div ref={rootRef} data-pinned={pinned}>
      <div ref={trackRef} className={styles.track}>
        <div ref={stickyRef} className={styles.sticky}>
          <div className={styles.viewport}>
            <div ref={railRef} className={styles.rail} style={columns}>
              <span className={styles.rowLabel} style={{ gridRow: 2 }}>
                Doing
              </span>
              <span className={styles.rowLabel} style={{ gridRow: 3 }}>
                Thinking
              </span>
              <span className={styles.rowLabel} style={{ gridRow: 4 }}>
                {curve}
              </span>
              <span className={styles.rowLabel} style={{ gridRow: 5 }}>
                Opportunity
              </span>
              {stages.map((stage, index) => {
                const column = { gridColumn: index + 2 }
                return (
                  <div key={stage.stage} className={styles.stageGroup} role="group" aria-label={stage.stage}>
                    <h3 className={styles.stage} style={{ ...column, gridRow: 1 }} data-stage={index} data-on={!pinned}>
                      <span className={styles.stageIndex}>{padIndex(index + 1)}</span>
                      {stage.stage}
                    </h3>
                    <p className={styles.cell} style={{ ...column, gridRow: 2 }}>
                      {stage.doing}
                    </p>
                    <p className={`${styles.cell} ${styles.thought}`} style={{ ...column, gridRow: 3 }}>
                      {stage.thinking}
                    </p>
                    <span
                      className={styles.dot}
                      style={{ ...column, gridRow: 4, '--y': `${levelY(stage.level)}%` } as CSSProperties}
                      data-stage={index}
                      data-on={!pinned}
                      aria-label={`${curve}: ${stage.level > 0 ? 'high' : stage.level < 0 ? 'low' : 'steady'}`}
                    />
                    <p
                      className={`${styles.cell} ${styles.opportunity}`}
                      style={{ ...column, gridRow: 5 }}
                      data-stage={index}
                      data-on={!pinned}
                    >
                      {stage.opportunity}
                    </p>
                  </div>
                )
              })}
              <svg
                className={styles.curve}
                viewBox={`0 0 ${stages.length * 100} 100`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d={curvePath(stages)} className={styles.curveGhost} />
                <path ref={pathRef} d={curvePath(stages)} className={styles.curveLine} pathLength={1} />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
