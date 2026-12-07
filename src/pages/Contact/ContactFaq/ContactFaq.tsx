import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import styles from './ContactFaq.module.css'
import { faqItems } from './faqItems'

gsap.registerPlugin(ScrollTrigger)

const HEADING = ['Before', 'we', 'start']
/** Words from this index on stay in the accent colour. */
const ACCENT_FROM = 1

interface ContactFaqProps {
  /** Reem's service titles, for the first answer (empty until they load). */
  services: string[]
}

/**
 * Frequently asked questions (reference: laboiteaslides.fr/contact, its FAQ).
 *
 * - The label comes into focus from a heavy blur, scrubbed with the scroll.
 * - The heading's words rise out of their masks one after another, landing
 *   from a slightly larger size; once, when the heading reaches the lower
 *   part of the screen.
 * - Questions are buttons that open their answers (any number at a time);
 *   the answer's height opens smoothly and the plus turns into a minus.
 * - The list wipes in with the scroll (Contact page `data-wipe`).
 */
export function ContactFaq({ services }: ContactFaqProps) {
  const rootRef = useRef<HTMLElement>(null)
  const items = useMemo(() => faqItems(services), [services])
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set())

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const label = root.querySelector('[data-faq="label"]')
      const heading = root.querySelector('[data-faq="heading"]')
      const words = gsap.utils.toArray<HTMLElement>('[data-faq="word"]', root)

      gsap.fromTo(
        label,
        { filter: 'blur(24px)', autoAlpha: 0 },
        {
          filter: 'blur(0px)',
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: { trigger: label, start: 'top bottom', end: 'top 70%', scrub: true },
        },
      )

      gsap.set(words, { yPercent: 130, scale: 1.05 })
      ScrollTrigger.create({
        trigger: heading,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to(words, { yPercent: 0, scale: 1, duration: 1.1, ease: 'expo.out', stagger: 0.09 })
        },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={rootRef} className={`container ${styles.faq}`} aria-labelledby="contact-faq-title">
      <div className={styles.head}>
        <div data-faq="label">
          <SectionLabel>FAQ</SectionLabel>
        </div>
        <h2 id="contact-faq-title" className={styles.heading} data-faq="heading">
          {HEADING.map((word, index) => (
            <Fragment key={word}>
              <span className={styles.mask}>
                <span className={index >= ACCENT_FROM ? `${styles.word} text-accent` : styles.word} data-faq="word">
                  {word}
                </span>
              </span>
              {index < HEADING.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </h2>
      </div>

      <ul className={styles.list} data-wipe>
        {items.map((item, index) => {
          const isOpen = open.has(index)
          const id = `contact-faq-${index}`
          return (
            <li key={item.question} className={styles.item} data-open={isOpen || undefined}>
              <h3 className={styles.question}>
                <button
                  type="button"
                  id={`${id}-button`}
                  className={styles.toggle}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-answer`}
                  onClick={() => toggle(index)}
                >
                  <span className={styles.number} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.questionText}>{item.question}</span>
                  <span className={styles.icon} aria-hidden="true" />
                </button>
              </h3>
              <div
                id={`${id}-answer`}
                role="region"
                aria-labelledby={`${id}-button`}
                className={styles.answer}
                inert={!isOpen}
              >
                <div className={styles.answerInner}>
                  {item.answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
