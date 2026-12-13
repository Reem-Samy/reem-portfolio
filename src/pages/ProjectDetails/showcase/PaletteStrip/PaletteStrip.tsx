import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { SectionHeading, Swatch } from '../../../../data/showcase/types'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './PaletteStrip.module.css'

gsap.registerPlugin(ScrollTrigger)

interface PaletteStripProps {
  id: string
  heading: SectionHeading
  swatches: Swatch[]
}

function isLight(hex: string) {
  const value = parseInt(hex.replace('#', ''), 16)
  const channel = (shift: number) => {
    const c = ((value >> shift) & 255) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0) > 0.36
}

export function PaletteStrip({ id, heading, swatches }: PaletteStripProps) {
  const stripRef = useRef<HTMLUListElement>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  useLayoutEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        strip.querySelectorAll('[data-swatch]'),
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: { trigger: strip, start: 'top 88%', end: 'top 40%', scrub: 0.6 },
        },
      )
    })
    return () => mm.revert()
  }, [swatches.length])

  const copy = (hex: string) => {
    void navigator.clipboard?.writeText(hex).then(() => setCopied(hex), () => undefined)
  }

  return (
    <ShowcaseSection id={id} heading={heading}>
      <ul ref={stripRef} className={styles.strip}>
        {swatches.map((swatch) => (
          <li key={`${swatch.hex}-${swatch.name}`} className={styles.item} data-swatch>
            <button
              type="button"
              className={styles.swatch}
              data-ink={isLight(swatch.hex) ? 'dark' : 'light'}
              style={{ '--swatch': swatch.hex } as CSSProperties}
              onClick={() => copy(swatch.hex)}
              aria-label={`${swatch.name}, ${swatch.hex}, ${swatch.role}. Copy the hex value`}
            >
              <span className={styles.name}>{swatch.name}</span>
              <span className={styles.meta}>
                <span className={styles.hex}>{copied === swatch.hex ? 'Copied' : swatch.hex}</span>
                <span className={styles.role}>{swatch.role}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="visually-hidden" aria-live="polite">
        {copied ? `${copied} copied` : ''}
      </p>
    </ShowcaseSection>
  )
}
