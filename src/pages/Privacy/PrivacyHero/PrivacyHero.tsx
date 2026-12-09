import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import { POLICY_DATES, formatPolicyDate } from '../privacyPolicy'
import styles from './PrivacyHero.module.css'

const HEADLINE = [['Privacy,'], ['in plain'], ['accent:words.']]

const GLANCE = [
  'No cookies, no analytics, no tracking.',
  'Only what you type into the contact form is stored.',
  'Never sold, rented or shared for marketing.',
  'Ask any time to see, fix or delete your data.',
]

interface PrivacyHeroProps {
  sectionCount: number
  readMinutes: number | null
}

export function PrivacyHero({ sectionCount, readMinutes }: PrivacyHeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-hero="${name}"]`, root)
      gsap.set(q('line'), { yPercent: 110 })
      gsap.set(q('label'), { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' })
      gsap.set(q('fade'), { autoAlpha: 0, y: 24 })
      gsap.set(q('panel'), { autoAlpha: 0, y: 40, clipPath: 'inset(0% 0% 100% 0%)' })
      gsap.set(q('row'), { autoAlpha: 0, x: -18 })
      gsap.set(q('star'), { scale: 0.4, rotate: -140, autoAlpha: 0 })
      if (!isRevealed) return
      gsap
        .timeline({ delay: 0.1, defaults: { ease: 'power4.out' } })
        .to(q('line'), { yPercent: 0, duration: 1.25, stagger: 0.11 }, 0)
        .to(q('label'), { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out' }, 0.25)
        .to(q('panel'), { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath,transform' }, 0.35)
        .to(q('star'), { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.4, ease: 'expo.out' }, 0.5)
        .to(q('row'), { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }, 0.7)
        .to(q('fade'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, 0.55)
    })
    return () => mm.revert()
  }, [isRevealed])

  return (
    <section ref={rootRef} className={styles.hero} aria-labelledby="privacy-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <div data-hero="label">
            <SectionLabel>Privacy Policy</SectionLabel>
          </div>
          <h1 id="privacy-title" className={styles.heading}>
            {HEADLINE.map(([part], index) => (
              <span key={part} className={styles.mask}>
                <span className={styles.line} data-hero="line">
                  {part.startsWith('accent:') ? <span className="text-accent">{part.slice(7)}</span> : part}
                </span>
                {index < HEADLINE.length - 1 && ' '}
              </span>
            ))}
          </h1>
          <p className={styles.text} data-hero="fade">
            This page explains what happens to the information you share on my portfolio: what is collected, why,
            where it is kept, and how you stay in control of it. No legal maze, just the honest details.
          </p>
          <dl className={styles.meta} data-hero="fade">
            <div>
              <dt>Effective</dt>
              <dd>
                <time dateTime={POLICY_DATES.effective}>{formatPolicyDate(POLICY_DATES.effective)}</time>
              </dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>
                <time dateTime={POLICY_DATES.updated}>{formatPolicyDate(POLICY_DATES.updated)}</time>
              </dd>
            </div>
            <div>
              <dt>Sections</dt>
              <dd>{String(sectionCount).padStart(2, '0')}</dd>
            </div>
            {readMinutes !== null && (
              <div>
                <dt>Reading time</dt>
                <dd>{readMinutes} min</dd>
              </div>
            )}
          </dl>
        </div>

        <aside className={styles.panel} aria-labelledby="privacy-glance-title" data-hero="panel">
          <span className={styles.starWrap} data-hero="star" aria-hidden="true">
            <BrandAsterisk className={styles.star} />
          </span>
          <h2 id="privacy-glance-title" className={styles.panelTitle}>
            At a glance
          </h2>
          <ol className={styles.glance}>
            {GLANCE.map((item, index) => (
              <li key={item} data-hero="row">
                <span className={styles.glanceKey} aria-hidden="true">
                  {String.fromCharCode(65 + index)}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  )
}
