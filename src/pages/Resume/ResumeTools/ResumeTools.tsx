import { gsap } from 'gsap'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ResumeData } from '../../../data/resume'
import { SectionHead } from '../shared/SectionHead'
import section from '../shared/Section.module.css'
import { BrandLogo } from './BrandLogo'
import { brandFor } from './brandLogos'
import { planFlights, type CardFlight, type StageMetrics } from './toolsLayout'
import styles from './ResumeTools.module.css'

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger)

interface ResumeToolsProps {
  tools: ResumeData['tools']
}

const OPEN_ANGLE = -38
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

interface FolderControls {
  toggle: () => void
}

export function ResumeTools({ tools }: ResumeToolsProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const controls = useRef<FolderControls | null>(null)
  const openRef = useRef(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const listId = useId()
  const trailId = useId().replace(/:/g, '')

  const toolsKey = tools.map((tool) => tool.name).join('|')

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const q = gsap.utils.selector(stage)
    const rig = q('[data-rig]')[0]
    const frontPanel = q('[data-front-panel]')[0]
    const front = q('[data-front]')[0]
    const back = q('[data-back]')[0]
    const cards = q('[data-card]')
    const drifts = q('[data-drift]')
    const bobs = q('[data-bob]')
    const trailSvg = q('[data-trails]')[0] as unknown as SVGSVGElement
    const trailMasks = q('[data-trail-mask]')
    const trailLines = q('[data-trail-line]')
    const reduced = () => window.matchMedia(REDUCED_MOTION).matches

    let seed = Math.floor(Math.random() * 2 ** 31)
    let timeline: gsap.core.Timeline | null = null
    let flights: CardFlight[] = []
    let idle: gsap.core.Tween[] = []
    let idling = false

    const heights = () => {
      const inline = stage.style.height
      stage.style.height = ''
      const closed = stage.getBoundingClientRect().height
      stage.style.height = inline
      return { closed, open: parseFloat(getComputedStyle(stage).getPropertyValue('--open-h')) }
    }

    const measure = (openHeight: number): StageMetrics => {
      const fromBottom = (element: HTMLElement) => stage.clientHeight - element.offsetTop
      return {
        width: stage.clientWidth,
        height: openHeight,
        folder: {
          left: back.offsetLeft,
          top: openHeight - fromBottom(back),
          width: back.offsetWidth,
          height: back.offsetHeight,
        },
        mouth: openHeight - fromBottom(front),
        card: { width: cards[0]?.offsetWidth ?? 0, height: cards[0]?.offsetHeight ?? 0 },
      }
    }

    const drift = drifts.map((element) => ({
      x: gsap.quickTo(element, 'x', { duration: 0.9, ease: 'power3.out' }),
      y: gsap.quickTo(element, 'y', { duration: 0.9, ease: 'power3.out' }),
    }))
    const startIdle = () => {
      if (idling || reduced()) return
      idling = true
      idle = bobs.map((element, index) => {
        const { bob, to } = flights[index]
        return gsap.to(element, {
          y: -bob.y,
          rotation: Math.sign(to.rotation || 1) * bob.rotation,
          duration: bob.duration,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: index * 0.08,
        })
      })
    }
    const stopIdle = () => {
      if (!idling) return
      idling = false
      for (const tween of idle) tween.kill()
      idle = []
      gsap.to(bobs, { y: 0, rotation: 0, duration: 0.35, ease: 'power2.out', overwrite: true })
      drift.forEach((d) => {
        d.x(0)
        d.y(0)
      })
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!idling || event.pointerType !== 'mouse') return
      const box = stage.getBoundingClientRect()
      const px = (event.clientX - box.left) / box.width - 0.5
      const py = (event.clientY - box.top) / box.height - 0.5
      drift.forEach((d, index) => {
        d.x(px * flights[index].depth * 2)
        d.y(py * flights[index].depth * 1.4)
      })
    }

    const build = (progress: number) => {
      timeline?.kill()
      const height = heights()
      const metrics = measure(height.open)
      flights = planFlights(cards.length, metrics, seed)
      trailSvg.setAttribute('viewBox', `0 0 ${metrics.width} ${metrics.height}`)
      trailSvg.style.height = `${metrics.height}px`

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          ScrollTrigger.refresh()
          if (openRef.current) startIdle()
        },
        onReverseComplete: () => ScrollTrigger.refresh(),
      })
      tl.fromTo(stage, { height: height.closed }, { height: height.open, duration: 0.7, ease: 'power2.inOut' }, 0)
      tl.to(frontPanel, { rotationX: OPEN_ANGLE, duration: 0.75, ease: 'power3.inOut' }, 0)
      flights.forEach((flight, index) => {
        const card = cards[index]
        gsap.set(card, {
          xPercent: -50,
          yPercent: 50,
          x: flight.card.from.x,
          y: flight.card.from.y,
          rotation: flight.card.from.rotation,
        })
        trailMasks[index].setAttribute('d', flight.path)
        trailLines[index].setAttribute('d', flight.path)

        tl.to(card, { motionPath: { path: flight.card.path }, duration: flight.duration, ease: 'power3.out' }, flight.delay)
          .fromTo(
            card,
            { rotation: flight.from.rotation, scale: 0.94 },
            { rotation: flight.to.rotation, scale: 1, duration: flight.duration, ease: 'back.out(2.2)' },
            flight.delay,
          )
          .fromTo(
            trailMasks[index],
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: flight.duration * 0.85, ease: 'power3.out' },
            flight.delay + 0.04,
          )
      })
      timeline = tl
      tl.progress(progress)
    }

    const toggle = () => {
      if (!timeline) return
      const opening = !openRef.current
      openRef.current = opening
      setOpen(opening)
      setActive(null)
      if (opening) {
        if (timeline.progress() === 0) {
          seed = Math.floor(Math.random() * 2 ** 31)
          build(0)
        }
        if (reduced()) {
          timeline.progress(1)
          ScrollTrigger.refresh()
        } else timeline.timeScale(1).play()
      } else {
        stopIdle()
        if (reduced()) {
          timeline.progress(0)
          ScrollTrigger.refresh()
        } else timeline.timeScale(1.3).reverse()
      }
    }
    controls.current = { toggle }

    build(openRef.current ? 1 : 0)
    if (openRef.current) startIdle()

    let width = stage.clientWidth
    let frame = 0
    const observer = new ResizeObserver(() => {
      if (stage.clientWidth === width) return
      width = stage.clientWidth
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!timeline) return
        const progress = timeline.progress()
        const wasPlaying = timeline.isActive()
        const backwards = timeline.reversed()
        build(progress)
        if (wasPlaying) {
          if (backwards) timeline.timeScale(1.3).reverse()
          else timeline.play()
        }
      })
    })
    observer.observe(stage)
    stage.addEventListener('pointermove', onPointerMove)

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        rig,
        { autoAlpha: 0, y: 70 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.2,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: stage, start: 'top 85%', once: true },
        },
      )
    })

    return () => {
      mm.revert()
      observer.disconnect()
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', onPointerMove)
      stopIdle()
      timeline?.kill()
      controls.current = null
    }
  }, [toolsKey])

  const onStageKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Escape' || !openRef.current) return
    controls.current?.toggle()
    stageRef.current?.querySelector<HTMLButtonElement>('[data-folder-button]')?.focus()
  }

  const onStagePointerDown = (event: React.PointerEvent) => {
    if (!(event.target as Element).closest('[data-card]')) setActive(null)
  }

  return (
    <section className={section.section} aria-labelledby="resume-tools-title">
      <div className={section.inner}>
        <SectionHead id="resume-tools-title" title="Tools" subtitle="Software & technologies I use" />
        <div
          ref={stageRef}
          className={styles.stage}
          data-state={open ? 'open' : 'closed'}
          onKeyDown={onStageKeyDown}
          onPointerDown={onStagePointerDown}
        >
          <div className={styles.rig} data-rig>
            <svg className={styles.trails} data-trails aria-hidden="true" focusable="false">
              <defs>
                {tools.map((tool, index) => (
                  <mask key={tool.name} id={`${trailId}-${index}`} maskUnits="userSpaceOnUse">
                    <path data-trail-mask pathLength={1} className={styles.trailMask} />
                  </mask>
                ))}
              </defs>
              {tools.map((tool, index) => (
                <path key={tool.name} data-trail-line className={styles.trail} mask={`url(#${trailId}-${index})`} />
              ))}
            </svg>

            <span className={styles.shadow} aria-hidden="true" />
            <div className={styles.back} data-back aria-hidden="true">
              <svg viewBox="0 0 340 250" preserveAspectRatio="none" focusable="false">
                <defs>
                  <linearGradient id={`${trailId}-back`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#c94600" />
                    <stop offset="1" stopColor="#7d2a00" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 20Q0 0 20 0H106Q116 0 122 8L132 22Q136 28 146 28H320Q340 28 340 48V230Q340 250 320 250H20Q0 250 0 230Z"
                  fill={`url(#${trailId}-back)`}
                />
                <path
                  d="M1 20Q1 1 20 1H106Q115.5 1 121 8.6L131 22.6Q135.5 29 146 29H320Q339 29 339 48"
                  fill="none"
                  stroke="rgb(255 255 255 / 18%)"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            <button
              type="button"
              className={styles.hit}
              data-folder-button
              aria-expanded={open}
              aria-controls={listId}
              aria-label={open ? 'Close the tools folder' : 'Open the tools folder'}
              onClick={() => controls.current?.toggle()}
            />

            <ul id={listId} className={styles.cards} inert={!open} aria-label="Tools">
              {tools.map((tool, index) => {
                const brand = brandFor(tool.name)
                return (
                  <li key={tool.name} className={styles.card} data-card data-active={active === index || undefined}>
                    <div className={styles.drift} data-drift>
                      <div className={styles.bob} data-bob>
                        <div
                          className={styles.face}
                          tabIndex={open ? 0 : -1}
                          onClick={() => setActive((current) => (current === index ? null : index))}
                        >
                          <span className={styles.logo}>
                            {brand ? <BrandLogo brand={brand} /> : <span className={styles.initial}>{tool.name[0]}</span>}
                          </span>
                          <span className={styles.name}>{tool.name}</span>
                          {tool.kind && <span className={styles.kind}>{tool.kind}</span>}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className={styles.front} data-front aria-hidden="true">
              <div className={styles.frontPanel} data-front-panel>
                <svg viewBox="0 0 340 195" preserveAspectRatio="none" focusable="false">
                  <defs>
                    <linearGradient id={`${trailId}-front`} x1="0" y1="0" x2="0.35" y2="1">
                      <stop offset="0" stopColor="#ff8a4a" />
                      <stop offset="0.45" stopColor="#ff641c" />
                      <stop offset="1" stopColor="#e04f0c" />
                    </linearGradient>
                  </defs>
                  <path d="M0 16Q0 0 16 0H324Q340 0 340 16V175Q340 195 320 195H20Q0 195 0 175Z" fill={`url(#${trailId}-front)`} />
                  <path d="M14 1.2H326" stroke="rgb(255 255 255 / 45%)" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M18 34H322" stroke="rgb(120 36 0 / 22%)" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M18 35.6H322" stroke="rgb(255 255 255 / 14%)" strokeWidth="1" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            <p className={styles.hint} aria-hidden="true">
              <span className={styles.hintPointer}>{open ? 'Click to close' : 'Click to explore'}</span>
              <span className={styles.hintTouch}>{open ? 'Tap to close' : 'Tap to explore'}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
