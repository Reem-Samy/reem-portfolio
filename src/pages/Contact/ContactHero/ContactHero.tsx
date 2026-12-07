import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { useRootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import styles from './ContactHero.module.css'

const HEADING_LINES = ["Let's create", 'something', 'together.']
/** The line set in the accent colour. */
const ACCENT_LINE = 2
const DESCRIPTION = 'Have a project in mind? Tell me about your idea, and let’s turn it into something meaningful.'

/**
 * Contact hero (reference: laboiteaslides.fr/contact): the GET IN TOUCH
 * label, then the oversized, left-aligned heading and a short line of text,
 * over the page's silk backdrop.
 *
 * Entrance (once the preloader lifts, or straight away on in-app
 * navigation): the heading lines rise out of their masks one after
 * another, the label wipes in from the left, and the text comes into
 * focus. With reduced motion everything is simply in place.
 */
export function ContactHero() {
  const rootRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-hero="line"]', root)
      const label = root.querySelector('[data-hero="label"]')
      const text = root.querySelector('[data-hero="text"]')
      gsap.set(lines, { yPercent: 108 })
      gsap.set(label, { autoAlpha: 0, clipPath: 'inset(0% 100% 0% 0%)' })
      gsap.set(text, { autoAlpha: 0, filter: 'blur(12px)', y: 16 })
      if (!isRevealed) return
      gsap
        .timeline({ delay: 0.1 })
        .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.11, ease: 'power4.out' }, 0)
        .to(label, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.out' }, 0.25)
        .to(text, { autoAlpha: 1, filter: 'blur(0px)', y: 0, duration: 1.1, ease: 'power3.out' }, 0.55)
    })
    return () => mm.revert()
  }, [isRevealed])

  return (
    <header ref={rootRef} className={`container ${styles.hero}`}>
      <div data-hero="label">
        <SectionLabel>Get in touch</SectionLabel>
      </div>
      <h1 className={styles.heading}>
        {HEADING_LINES.map((line, index) => (
          <span key={line} className={styles.mask}>
            <span className={index === ACCENT_LINE ? `${styles.line} text-accent` : styles.line} data-hero="line">
              {line}
            </span>
            {index < HEADING_LINES.length - 1 ? ' ' : null}
          </span>
        ))}
      </h1>
      <p className={styles.text} data-hero="text">
        {DESCRIPTION}
      </p>
    </header>
  )
}
