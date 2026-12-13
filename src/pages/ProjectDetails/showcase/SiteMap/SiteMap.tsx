import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import type { SectionHeading, SiteBranch } from '../../../../data/showcase/types'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './SiteMap.module.css'

gsap.registerPlugin(ScrollTrigger)

interface SiteMapProps {
  id: string
  heading: SectionHeading
  root: string
  branches: SiteBranch[]
}

export function SiteMap({ id, heading, root, branches }: SiteMapProps) {
  const treeRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const tree = treeRef.current
    if (!tree) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-tree="${name}"]`, tree)
      gsap
        .timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: tree, start: 'top 78%', toggleActions: 'play none none none' },
        })
        .fromTo(q('root'), { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.6 })
        .fromTo(q('stem'), { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: 'power2.inOut' }, '-=0.2')
        .fromTo(q('bus'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' })
        .fromTo(q('branch'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07 }, '-=0.25')
        .fromTo(q('leaf'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.03 }, '-=0.3')
    })
    return () => mm.revert()
  }, [branches.length])

  return (
    <ShowcaseSection id={id} heading={heading}>
      <div ref={treeRef} className={styles.tree} style={{ '--count': branches.length } as CSSProperties}>
        <p className={styles.root} data-tree="root">
          {root}
        </p>
        <span className={styles.stem} data-tree="stem" aria-hidden="true" />
        <div className={styles.level}>
          <span className={styles.bus} data-tree="bus" aria-hidden="true" />
          <ul className={styles.branches}>
            {branches.map((branch, index) => (
              <li key={branch.label} className={styles.branch} data-tree="branch">
                <span className={styles.branchIndex}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.branchName}>{branch.label}</span>
                {branch.children && branch.children.length > 0 && (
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
    </ShowcaseSection>
  )
}
