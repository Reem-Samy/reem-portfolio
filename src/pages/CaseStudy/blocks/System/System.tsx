import { gsap } from 'gsap'
import { useRef, useState, type CSSProperties } from 'react'
import type { KitSpec, TypeTier } from '../../../../data/caseStudies/types'
import type { Swatch } from '../../../../data/showcase/types'
import { MOTION_QUERY, useMotion } from '../../motion'
import styles from './System.module.css'

interface SystemProps {
  swatches: Swatch[]
  typography: TypeTier[]
  kit: KitSpec
}

const WEIGHTS: Record<number, string> = { 400: 'Regular', 500: 'Medium', 600: 'Semibold', 700: 'Bold', 800: 'Extra bold' }

const SCATTER = [
  { x: -120, y: -60, r: -14 },
  { x: 140, y: -90, r: 12 },
  { x: -160, y: 50, r: 9 },
  { x: 120, y: 80, r: -10 },
  { x: 0, y: 140, r: 6 },
]

function inkFor(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16)
  const channel = (shift: number) => {
    const c = ((value >> shift) & 255) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const luminance = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0)
  return luminance > 0.22 ? '#0e1015' : '#ffffff'
}

export function System({ swatches, typography, kit }: SystemProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useMotion(ref, (mm, root) => {
    mm.add(MOTION_QUERY, () => {
      gsap.fromTo(
        root.querySelectorAll('[data-swatch]'),
        { flexGrow: 0.15, clipPath: 'inset(100% 0% 0% 0%)' },
        {
          flexGrow: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: { trigger: root.querySelector('[data-palette]'), start: 'top 85%', end: 'top 35%', scrub: true },
        },
      )
      gsap.fromTo(
        root.querySelectorAll('[data-type-row]'),
        { autoAlpha: 0, x: -40 },
        {
          autoAlpha: 1,
          x: 0,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: root.querySelector('[data-type]'), start: 'top 80%', end: 'top 30%', scrub: true },
        },
      )
      gsap.utils.toArray<HTMLElement>('[data-kit-part]', root).forEach((part, index) => {
        const from = SCATTER[index % SCATTER.length]
        gsap.fromTo(
          part,
          { x: from.x, y: from.y, rotate: from.r, autoAlpha: 0.2 },
          {
            x: 0,
            y: 0,
            rotate: 0,
            autoAlpha: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: root.querySelector('[data-kit]'), start: 'top 90%', end: 'center 55%', scrub: true },
          },
        )
      })
    })
  })

  const copy = (hex: string) => {
    void navigator.clipboard?.writeText(hex).then(() => {
      setCopied(hex)
      window.setTimeout(() => setCopied((value) => (value === hex ? null : value)), 1400)
    })
  }

  const kitStyle = {
    '--kit-ground': kit.ground,
    '--kit-surface': kit.surface,
    '--kit-ink': kit.ink,
    '--kit-muted': kit.muted,
    '--kit-primary': kit.primary,
    '--kit-on-primary': kit.onPrimary,
    '--kit-radius': `${kit.radius}px`,
    '--kit-font': kit.serif ? "Georgia, 'Times New Roman', serif" : 'var(--font-body)',
  } as CSSProperties

  return (
    <div ref={ref} className="container">
      <div className={styles.palette} data-palette>
        {swatches.map((swatch) => (
          <button
            key={swatch.hex}
            type="button"
            className={styles.swatch}
            style={{ '--swatch': swatch.hex, '--swatch-ink': inkFor(swatch.hex) } as CSSProperties}
            data-swatch
            onClick={() => copy(swatch.hex)}
            aria-label={`${swatch.name}, ${swatch.hex}, ${swatch.role}. Copy the colour code`}
          >
            <span className={styles.swatchName}>{swatch.name}</span>
            <span className={styles.swatchMeta}>
              {copied === swatch.hex ? 'Copied' : swatch.hex}
              <span>{swatch.role}</span>
            </span>
          </button>
        ))}
      </div>

      <div className={styles.split}>
        <div className={styles.type} data-type>
          <p className={styles.label}>Type hierarchy</p>
          {typography.map((tier) => (
            <div key={tier.role} className={styles.typeRow} data-type-row>
              <span className={styles.typeRole}>
                {tier.role}
                <span>{WEIGHTS[tier.weight] ?? tier.weight}</span>
              </span>
              <span
                className={styles.typeSample}
                style={
                  {
                    fontSize: `clamp(${Math.max(14, tier.size * 0.55)}px, ${tier.size / 16}vw + 0.5rem, ${tier.size}px)`,
                    fontWeight: tier.weight,
                    letterSpacing: tier.spacing ? `${tier.spacing}em` : undefined,
                    fontFamily: tier.serif ? "Georgia, 'Times New Roman', serif" : undefined,
                  }
                }
              >
                {tier.sample}
              </span>
            </div>
          ))}
        </div>

        <div className={styles.kitWrap} data-kit>
          <p className={styles.label}>Components, assembled</p>
          <div className={styles.kit} style={kitStyle}>
            <div className={styles.kitCard} data-kit-part>
              <span className={styles.kitMeta}>{kit.card.meta}</span>
              <strong className={styles.kitTitle}>{kit.card.title}</strong>
              {kit.card.value && <span className={styles.kitValue}>{kit.card.value}</span>}
            </div>
            <div className={styles.kitChips} data-kit-part>
              {kit.chips.map((chip, index) => (
                <span key={chip} className={styles.kitChip} data-on={index === 0}>
                  {chip}
                </span>
              ))}
            </div>
            <div className={styles.kitField} data-kit-part>
              {kit.field}
            </div>
            <div className={styles.kitActions}>
              <span className={styles.kitButton} data-kit-part>
                {kit.button}
              </span>
              {kit.ghost && (
                <span className={styles.kitGhost} data-kit-part>
                  {kit.ghost}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
