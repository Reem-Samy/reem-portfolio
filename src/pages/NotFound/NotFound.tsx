import { gsap } from 'gsap'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router'
import { BrandAsterisk } from '../../components/BrandAsterisk/BrandAsterisk'
import { Button } from '../../components/Button/Button'
import { SectionLabel } from '../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../config/navigation'
import type { RootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { buildEntrance, startInteraction, startStillInteraction, type NotFoundParts } from './notFoundMotion'
import styles from './NotFound.module.css'

const HEADING = 'Well, this wasn’t the plan.'
/** Fine columns of the editorial grid (as on the Home "About me" section), plus the two outer edges. */
const GRID_LINES = 7

/**
 * Not found (`/404`, every unknown address, and a project that doesn't
 * exist): 4 ✳ 4 set huge, white, with Reem's orange asterisk (the Home
 * "About me" mark) standing in for the zero, over the site's fine grid
 * lines; then ERROR 404 — PAGE NOT FOUND, the heading, a line of text and
 * the way back (home, or the work).
 *
 * Motion (notFoundMotion.ts): a staged entrance once the page is showing
 * (after the preloader on a first visit); then the star turns slowly, spins
 * up when hovered and whirls with a bounce when clicked or tapped (it's a
 * button, so Enter and Space too); with a mouse the numbers, the star and
 * the grid drift a little after the pointer and the numbers tilt. Hovering
 * a number (or tapping it) turns it to an outline. Reduced motion: all in
 * place and still; a click turns the star a step.
 */
export function NotFoundPage() {
  // Also shown by the error boundary above the layout, where there's no outlet context.
  const context = useOutletContext<RootOutletContext | undefined>()
  const isRevealed = context?.isRevealed ?? true
  const rootRef = useRef<HTMLElement>(null)
  const [outlined, setOutlined] = useState<[boolean, boolean]>([false, false])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const one = (selector: string) => root.querySelector<HTMLElement>(selector)!
    const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root)
    const parts: NotFoundParts = {
      root,
      grid: one('[data-nf="grid"]'),
      lines: all('[data-nf="line"]'),
      glow: one('[data-nf="glow"]'),
      digits: all('[data-nf="digit"]').map((outer) => ({ outer, inner: outer.firstElementChild as HTMLElement })),
      star: {
        button: one('[data-nf="star"]'),
        enter: one('[data-nf="star-enter"]'),
        move: one('[data-nf="star-move"]'),
        spin: one('[data-nf="star-spin"]'),
        pop: one('[data-nf="star-pop"]'),
      },
      label: one('[data-nf="label"]'),
      words: all('[data-nf="word"]'),
      text: one('[data-nf="text"]'),
      buttons: all('[data-nf="button"]'),
    }

    const mm = gsap.matchMedia()
    mm.add(
      { moving: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' },
      (media) => {
        if (media.conditions?.still) return startStillInteraction(parts)
        const entrance = buildEntrance(parts)
        const stop = startInteraction(parts)
        if (isRevealed) entrance.play()
        return () => {
          entrance.kill()
          stop()
        }
      },
    )
    return () => mm.revert()
  }, [isRevealed])

  // Touch: a tap on a number turns it to an outline and back (a mouse does it on hover).
  const toggleOutline = (index: 0 | 1) => (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') return
    setOutlined((current) => {
      const next: [boolean, boolean] = [...current]
      next[index] = !next[index]
      return next
    })
  }

  const digit = (index: 0 | 1) => (
    <span className={styles.digitSlot} data-nf="digit">
      <span
        className={styles.digit}
        data-outlined={outlined[index] || undefined}
        onPointerDown={toggleOutline(index)}
        aria-hidden="true"
      >
        4
      </span>
    </span>
  )

  return (
    <main ref={rootRef} className={styles.page}>
      <title>Page not found — Reem Samy</title>
      <meta name="robots" content="noindex" />

      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.grid} data-nf="grid">
          {Array.from({ length: GRID_LINES }, (_, index) => (
            <span key={index} className={styles.line} data-nf="line" />
          ))}
          <span className={styles.glow} data-nf="glow" />
        </div>
      </div>

      <div className={`container ${styles.inner}`}>
        <div className={styles.figure}>
          <span className="visually-hidden">404 — Page not found</span>
          {digit(0)}
          <span className={styles.starSlot} data-nf="star-enter">
            <span className={styles.starMove} data-nf="star-move">
              <button type="button" className={styles.star} data-nf="star" aria-label="Spin the star">
                <span className={styles.starPop} data-nf="star-pop">
                  <span className={styles.starSpin} data-nf="star-spin">
                    <BrandAsterisk />
                  </span>
                </span>
              </button>
            </span>
          </span>
          {digit(1)}
        </div>

        <div className={styles.copy}>
          <div data-nf="label">
            <SectionLabel>Error 404 — Page not found</SectionLabel>
          </div>
          <h1 className={styles.heading}>
            {HEADING.split(' ').map((word, index) => (
              // The space sits outside the mask, or the mask would swallow it.
              <Fragment key={index}>
                {index > 0 && ' '}
                <span className={styles.mask}>
                  <span className={styles.word} data-nf="word">
                    {word}
                  </span>
                </span>
              </Fragment>
            ))}
          </h1>
          <p className={styles.text} data-nf="text">
            Looks like you’ve wandered a little off track. Let’s get you back to something worth exploring.
          </p>
          <div className={styles.actions}>
            <span data-nf="button">
              <Button to={ROUTES.home}>Back to home</Button>
            </span>
            <span data-nf="button">
              <Button to={ROUTES.projects} variant="outline">
                Explore my work
              </Button>
            </span>
          </div>
        </div>
      </div>
    </main>
  )
}
