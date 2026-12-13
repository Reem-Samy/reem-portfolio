import { gsap } from 'gsap'
import { useRef, type CSSProperties } from 'react'
import type { TreeBranch } from '../../../../data/caseStudies/types'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Tree.module.css'

interface TreeProps {
  root: string
  branches: TreeBranch[]
}

export function Tree({ root, branches }: TreeProps) {
  const ref = useRef<HTMLDivElement>(null)

  useMotion(ref, (mm, element) => {
    mm.add(MOTION_QUERY, () => {
      gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: element, start: 'top 80%', end: 'bottom 75%', scrub: true },
        })
        .fromTo('[data-tree="root"]', { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1 })
        .fromTo('[data-tree="stem"]', { scaleY: 0 }, { scaleY: 1 })
        .fromTo('[data-tree="bar"]', { scaleX: 0 }, { scaleX: 1 })
        .fromTo('[data-tree="head"]', { y: -24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.12 })
        .fromTo('[data-tree="leaf"]', { x: -12, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.03 }, '<0.2')
    })
  })

  return (
    <div ref={ref} className="container">
      <div className={styles.tree} style={{ '--branches': branches.length } as CSSProperties}>
        <span className={styles.root} data-tree="root">
          {root}
        </span>
        <span className={styles.stem} data-tree="stem" aria-hidden="true" />
        <div className={styles.span}>
          <span className={styles.bar} data-tree="bar" aria-hidden="true" />
          <ul className={styles.branches}>
          {branches.map((branch) => (
            <li key={branch.title} className={styles.branch}>
              <span className={styles.head} data-tree="head">
                {branch.title}
              </span>
              {branch.children.length > 0 && (
                <ul className={styles.leaves}>
                  {branch.children.map((child) => (
                    <li key={child} className={styles.leaf} data-tree="leaf">
                      {child}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
