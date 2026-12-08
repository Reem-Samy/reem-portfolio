import { gsap } from 'gsap'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { RootOutletContext } from '../../../layouts/RootLayout/rootOutletContext'
import { AsteriskDisc } from '../../Home/HomeAbout/AsteriskDisc/AsteriskDisc'
import { SentCurtain } from '../SentCurtain/SentCurtain'
import type { GlobeHandle } from '../SentGlobe/globeScene'
import { SentGlobe } from '../SentGlobe/SentGlobe'
import { formatSentAt, type SentDetails } from '../sentDetails'
import { buildEntrance, TRAIL_PATH, type SentParts } from './sentMotion'
import styles from './SentScene.module.css'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function focusWhenInteractive(target: HTMLElement | null) {
  if (!target) return undefined
  const blocker = target.closest('[inert]')
  if (!blocker) {
    target.focus({ preventScroll: true })
    return undefined
  }
  const observer = new MutationObserver(() => {
    if (blocker.hasAttribute('inert')) return
    observer.disconnect()
    target.focus({ preventScroll: true })
  })
  observer.observe(blocker, { attributes: true, attributeFilter: ['inert'] })
  return () => observer.disconnect()
}

interface SentSceneProps {
  details: SentDetails
}

export function SentScene({ details }: SentSceneProps) {
  const context = useOutletContext<RootOutletContext | undefined>()
  const isRevealed = context?.isRevealed ?? true
  const rootRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [curtain] = useState(() => isRevealed && !window.matchMedia(REDUCED_MOTION).matches)
  const globeRef = useRef<GlobeHandle | null>(null)
  const ids = useId().replace(/:/g, '')
  const sentAt = formatSentAt(details.sentAt)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const stopFocus = isRevealed ? focusWhenInteractive(titleRef.current) : undefined
    const one = (name: string) => root.querySelector<HTMLElement>(`[data-sent="${name}"]`)!
    const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-sent="${name}"]`, root)
    const parts: SentParts = {
      stage: one('stage'),
      envelope: one('envelope'),
      envelopeBody: one('envelope-body'),
      letter: one('letter'),
      flap: one('flap'),
      seal: one('seal'),
      sealRipple: one('seal-ripple'),
      trail: one('trail'),
      trailMask: one('trail-mask'),
      globe: one('globe'),
      label: one('label'),
      lines: all('line'),
      text: one('text'),
      rows: all('row'),
      actions: all('action'),
    }

    const mm = gsap.matchMedia()
    mm.add({ moving: '(prefers-reduced-motion: no-preference)', still: REDUCED_MOTION }, (media) => {
      if (media.conditions?.still) return
      const entrance = buildEntrance(parts, curtain ? 0.55 : 0.1, () => globeRef.current?.spinIn())
      if (isRevealed) entrance.play()
      return () => {
        entrance.kill()
      }
    })
    return () => {
      stopFocus?.()
      mm.revert()
    }
  }, [curtain, isRevealed])

  const rows: [string, string][] = [
    ['From', details.name],
    ['Reply to', details.email],
    ['Project', details.service],
    ...(details.timeline ? ([['Timeline', details.timeline]] as [string, string][]) : []),
  ]

  return (
    <main ref={rootRef} className={styles.page}>
      <title>Message sent — Reem Samy</title>
      <meta name="robots" content="noindex" />
      {curtain && <SentCurtain mode="reveal" />}

      <div className={`container ${styles.layout}`}>
        <div className={styles.copy}>
          <div data-sent="label">
            <SectionLabel>Message received</SectionLabel>
          </div>
          <h1 ref={titleRef} className={styles.title} tabIndex={-1}>
            <span className={styles.mask}>
              <span className={styles.line} data-sent="line">
                Sealed &amp;
              </span>
            </span>
            <span className={styles.mask}>
              <span className={styles.line} data-sent="line">
                sent, <span className="text-accent">{details.firstName}.</span>
              </span>
            </span>
          </h1>
          <p className={styles.text} data-sent="text">
            Your message is safely in my inbox. I’ll read it carefully and reply to <strong>{details.email}</strong>.
          </p>

          <dl className={styles.receipt}>
            <div className={styles.receiptHead} data-sent="row">
              <span>Delivery receipt</span>
              <time dateTime={details.sentAt}>{sentAt}</time>
            </div>
            {rows.map(([label, value]) => (
              <div key={label} className={styles.row} data-sent="row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.actions}>
            <span data-sent="action">
              <Button to={ROUTES.projects}>Explore my work</Button>
            </span>
            <span data-sent="action">
              <Button to={ROUTES.home} variant="outline">
                Back to home
              </Button>
            </span>
            <span data-sent="action">
              <Link to={ROUTES.contact} className={`marker ${styles.again}`}>
                <span className="marker__label">Send another message</span>
              </Link>
            </span>
          </div>
        </div>

        <div className={styles.stage} data-sent="stage">
          <svg className={styles.trail} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <defs>
              <mask id={`${ids}-trail`} maskUnits="userSpaceOnUse" x="-100" y="-200" width="400" height="400">
                <path d={TRAIL_PATH} pathLength={1} className={styles.trailMask} data-sent="trail-mask" />
              </mask>
            </defs>
            <path d={TRAIL_PATH} className={styles.trailLine} mask={`url(#${ids}-trail)`} data-sent="trail" />
          </svg>

          <SentGlobe handleRef={globeRef} />

          <div className={styles.envelope} data-sent="envelope" aria-hidden="true">
            <div className={styles.envelopeBody} data-sent="envelope-body">
              <svg className={styles.back} viewBox="0 0 300 200" preserveAspectRatio="none" focusable="false">
                <rect width="300" height="200" rx="12" />
              </svg>
              <div className={styles.letter} data-sent="letter">
                <span className={styles.letterTo}>Dear Reem,</span>
                <span className={styles.letterLine} />
                <span className={styles.letterLine} />
                <span className={styles.letterLine} data-short />
                <span className={styles.letterFrom}>— {details.firstName}</span>
              </div>
              <svg className={styles.front} viewBox="0 0 300 200" preserveAspectRatio="none" focusable="false">
                <path className={styles.pocket} d="M0 6 L150 112 L300 6 L300 188 Q300 200 288 200 L12 200 Q0 200 0 188 Z" />
                <path className={styles.fold} d="M2 197 L132 100 M298 197 L168 100" />
              </svg>
              <div className={styles.flap} data-sent="flap">
                <svg viewBox="0 0 300 124" preserveAspectRatio="none" focusable="false">
                  <path d="M0 10 Q0 0 12 0 H288 Q300 0 300 10 L164 116 Q150 126 136 116 Z" />
                </svg>
              </div>
              <span className={styles.seal} data-sent="seal">
                <AsteriskDisc variant="orange" />
              </span>
              <span className={styles.sealRipple} data-sent="seal-ripple" />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
