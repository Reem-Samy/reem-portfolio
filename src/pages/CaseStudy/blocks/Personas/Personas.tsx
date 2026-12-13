import { gsap } from 'gsap'
import { useRef, useState, type CSSProperties } from 'react'
import type { Persona } from '../../../../data/caseStudies/types'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './Personas.module.css'

interface PersonasProps {
  personas: Persona[]
  note: string
}

const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')

export function Personas({ personas, note }: PersonasProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [focus, setFocus] = useState<number | null>(null)

  useMotion(
    ref,
    (mm, root) => {
      mm.add(`${MOTION_QUERY} and (min-width: 768px)`, () => {
        const deck = root.querySelector<HTMLElement>('[data-persona="deck"]')
        const cards = gsap.utils.toArray<HTMLElement>('[data-persona="card"]', root)
        if (!deck) return
        const deckBox = deck.getBoundingClientRect()
        const centre = deckBox.left + deckBox.width / 2
        cards.forEach((card, index) => {
          const box = card.getBoundingClientRect()
          const offset = centre - (box.left + box.width / 2)
          const spread = index - (cards.length - 1) / 2
          gsap.fromTo(
            card,
            { x: offset + spread * 18, y: 40 + Math.abs(spread) * 14, rotate: spread * 5, scale: 0.92 },
            {
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: deck, start: 'top 85%', end: 'top 30%', scrub: true },
            },
          )
        })
      })
      mm.add(MOTION_QUERY, () => {
        gsap.fromTo(
          root.querySelectorAll('[data-persona="row"]'),
          { autoAlpha: 0, x: -16 },
          {
            autoAlpha: 1,
            x: 0,
            stagger: 0.05,
            ease: 'power2.out',
            scrollTrigger: { trigger: root, start: 'top 55%', end: 'center 45%', scrub: true },
          },
        )
      })
    },
    [personas.length],
  )

  return (
    <div ref={ref} className="container">
      <p className={styles.note} data-reveal="fade">
        <span className={styles.tag}>Personas</span>
        {note}
      </p>
      <ul className={styles.deck} data-persona="deck" data-count={personas.length} data-focus={focus !== null}>
        {personas.map((persona, index) => (
          <li
            key={persona.name}
            className={styles.card}
            data-persona="card"
            data-active={focus === index}
            onPointerEnter={() => setFocus(index)}
            onPointerLeave={() => setFocus(null)}
          >
            <div className={styles.head}>
              <span className={styles.avatar} aria-hidden="true" style={{ '--hue': `${index * 38}deg` } as CSSProperties}>
                {initialsOf(persona.name)}
              </span>
              <div>
                <h3 className={styles.name}>{persona.name}</h3>
                <p className={styles.role}>{persona.role}</p>
              </div>
            </div>
            <blockquote className={styles.quote}>{persona.quote}</blockquote>
            <div className={styles.lists}>
              <div>
                <p className={styles.listLabel}>Goals</p>
                <ul className={styles.list}>
                  {persona.goals.map((goal) => (
                    <li key={goal} data-persona="row">
                      {goal}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className={styles.listLabel}>Frustrations</p>
                <ul className={styles.list} data-kind="pain">
                  {persona.frustrations.map((item) => (
                    <li key={item} data-persona="row">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className={styles.needs}>
              <span>Needs from the design</span>
              {persona.needs}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
