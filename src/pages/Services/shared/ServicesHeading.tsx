import type { ReactNode } from 'react'
import typeStyles from './Type.module.css'

interface ServicesHeadingProps {
  id: string
  /** One entry per line; each line rises out of its own mask. */
  lines: ReactNode[]
  /** Lines (by index) set in the accent colour. */
  accent?: number[]
  level?: 'h1' | 'h2'
  className?: string
  /** `line` (scroll-scrubbed, see useScrollReveal) or `intro` (animated by the hero). */
  reveal?: 'line' | 'intro'
}

/** An oversized uppercase heading built from masked lines (Services page). */
export function ServicesHeading({
  id,
  lines,
  accent = [],
  level = 'h2',
  className,
  reveal = 'line',
}: ServicesHeadingProps) {
  const Tag = level
  return (
    <Tag id={id} className={[typeStyles.heading, className].filter(Boolean).join(' ')}>
      {lines.map((line, index) => (
        <span key={index} className={typeStyles.mask}>
          <span
            className={`${typeStyles.line} ${accent.includes(index) ? 'text-accent' : ''}`}
            {...(reveal === 'line' ? { 'data-reveal': 'line' } : { 'data-intro': 'line' })}
          >
            {line}
          </span>
          {index < lines.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  )
}
