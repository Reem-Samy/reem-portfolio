import { gsap } from 'gsap'
import { useRef } from 'react'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './LitText.module.css'

interface LitTextProps {
  text: string
  accent?: string[]
  className?: string
  as?: 'p' | 'blockquote'
}

const normalise = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '')

export function LitText({ text, accent = [], className, as: Tag = 'p' }: LitTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const accented = new Set(accent.map(normalise))
  const words = text.split(/\s+/)

  useMotion(
    ref,
    (mm, root) => {
      mm.add(MOTION_QUERY, () => {
        gsap.fromTo(
          root.querySelectorAll('[data-word]'),
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: { trigger: root, start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        )
      })
    },
    [text],
  )

  return (
    <div ref={ref}>
      <Tag className={[styles.lit, className].filter(Boolean).join(' ')}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className={accented.has(normalise(word)) ? styles.accent : undefined}
          data-word
        >
          {word}
          {index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
      </Tag>
    </div>
  )
}
