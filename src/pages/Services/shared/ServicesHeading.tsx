import type { ReactNode } from 'react'
import typeStyles from './Type.module.css'

interface ServicesHeadingProps {
  id: string
  lines: ReactNode[]
  accent?: number[]
  level?: 'h1' | 'h2'
  className?: string
  reveal?: 'line' | 'intro'
}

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
