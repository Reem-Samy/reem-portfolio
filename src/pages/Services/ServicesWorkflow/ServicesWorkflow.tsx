import { gsap } from 'gsap'
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { scrollToPosition } from '../../../hooks/useSmoothScroll'
import { createParticleField, type ParticleField } from './particleField'
import styles from './ServicesWorkflow.module.css'
import { WORKFLOW_STEPS } from './workflowSteps'

const SPREAD = 62
const MAX_BLUR = 12
const SNAP_IDLE = 380
const SNAP_RANGE = 0.3

const LAST = WORKFLOW_STEPS.length - 1
const pad = (n: number) => String(n).padStart(2, '0')
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function ServicesWorkflow() {
  const sectionRef = useRef<HTMLElement>(null)
  const dialRef = useRef<HTMLDivElement>(null)
  const wheelRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const indexRef = useRef<HTMLElement>(null)
  const fieldRef = useRef<ParticleField | null>(null)
  const [animated] = useState(() => !prefersReducedMotion())

  useLayoutEffect(() => {
    const section = sectionRef.current
    const dial = dialRef.current
    const wheel = wheelRef.current
    const canvas = canvasRef.current
    const list = listRef.current
    const index = indexRef.current
    if (!animated || !section || !dial || !wheel || !canvas || !list || !index) return

    const steps = Array.from(list.children) as HTMLElement[]
    const numbers = Array.from(wheel.children) as HTMLElement[]
    const wide = window.matchMedia('(min-width: 1024px)')
    const field = createParticleField(
      canvas,
      WORKFLOW_STEPS.map((step) => step.icon),
      { interactive: true },
    )
    fieldRef.current = field

    let stepAngle = 28
    let dialDirection = 1
    const readDial = () => {
      const style = getComputedStyle(dial)
      stepAngle = parseFloat(style.getPropertyValue('--step-angle')) || 28
      dialDirection = parseFloat(style.getPropertyValue('--dial-dir')) || 1
    }

    const progress = () => {
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      return travel > 0 ? clamp(-rect.top / travel, 0, 1) : 0
    }

    let position = Number.NaN
    let active = -1
    const layout = (next: number) => {
      if (next === position) return
      position = next
      steps.forEach((step, i) => {
        const offset = i - next
        const distance = Math.min(Math.abs(offset), 1)
        const soft = Math.max(0, distance - 0.18) / 0.82
        step.style.transform = `translateY(calc(-50% + ${(offset * SPREAD).toFixed(3)}svh))`
        step.style.filter = soft > 0.005 ? `blur(${(soft * MAX_BLUR).toFixed(2)}px)` : 'none'
        step.style.opacity = Math.abs(offset) > 1.4 ? '0' : (1 - distance * 0.97).toFixed(3)
      })
      wheel.style.transform = `rotate(${(-dialDirection * next * stepAngle).toFixed(3)}deg)`
      numbers.forEach((number, i) => {
        number.style.opacity = clamp(2.6 - Math.abs(i - next), 0, 1).toFixed(3)
      })
      const now = clamp(Math.round(next), 0, LAST)
      if (now !== active) {
        active = now
        numbers.forEach((number, i) => number.toggleAttribute('data-active', i === now))
        steps.forEach((step, i) => step.toggleAttribute('data-active', i === now))
        index.textContent = pad(now + 1)
      }
    }

    let built = false
    const build = () => {
      readDial()
      field.build(wide.matches ? 'corner' : 'centre')
      built = true
      position = Number.NaN
    }

    const tick = (_time: number, deltaMs: number) => {
      const next = progress() * LAST
      layout(next)
      field.draw(next, deltaMs)
    }
    let running = false
    const setRunning = (run: boolean) => {
      if (run === running) return
      running = run
      if (run) {
        if (!built) build()
        gsap.ticker.add(tick)
      } else {
        gsap.ticker.remove(tick)
      }
    }

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        if (!built) build()
        tick(0, 16)
      },
      { rootMargin: '100% 0px' },
    )
    near.observe(section)
    const onScreen = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting))
    onScreen.observe(section)

    let resizeTimer = 0
    const resize = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (!built) return
        build()
        tick(0, 16)
      }, 150)
    })
    resize.observe(canvas)

    let snapTimer = 0
    const snap = () => {
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      if (rect.top > 0 || -rect.top > travel) return
      const stepPosition = (-rect.top / travel) * LAST
      const off = Math.round(stepPosition) - stepPosition
      if (Math.abs(off) < 0.01 || Math.abs(off) > SNAP_RANGE) return
      scrollToPosition(window.scrollY + (off / LAST) * travel)
    }
    const onScroll = () => {
      window.clearTimeout(snapTimer)
      snapTimer = window.setTimeout(snap, SNAP_IDLE)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      setRunning(false)
      near.disconnect()
      onScreen.disconnect()
      resize.disconnect()
      window.clearTimeout(resizeTimer)
      window.clearTimeout(snapTimer)
      window.removeEventListener('scroll', onScroll)
      fieldRef.current = null
    }
  }, [animated])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current
    if (!canvas || !fieldRef.current) return
    const rect = canvas.getBoundingClientRect()
    fieldRef.current.setPointer(event.clientX - rect.left, event.clientY - rect.top)
  }
  const handlePointerLeave = () => fieldRef.current?.clearPointer()

  return (
    <section
      ref={sectionRef}
      className={animated ? `${styles.section} ${styles.isDial}` : styles.section}
      aria-labelledby="workflow-title"
    >
      <div className={styles.stage} onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
        <div className={`container ${styles.top}`}>
          <SectionLabel>My workflow</SectionLabel>
          <h2 id="workflow-title" className={styles.heading}>
            From first call to launch.
          </h2>
          <p className={styles.counter} aria-hidden="true">
            <b ref={indexRef}>01</b> / {pad(WORKFLOW_STEPS.length)}
          </p>
        </div>

        <div ref={dialRef} className={styles.dial} aria-hidden="true">
          <div className={styles.ring} />
          <div ref={wheelRef} className={styles.wheel}>
            {WORKFLOW_STEPS.map((step, i) => (
              <span
                key={step.title}
                className={styles.number}
                style={{ '--i': i } as CSSProperties}
                data-active={i === 0 || undefined}
              >
                <span>
                  <i />
                  {pad(i + 1)}
                </span>
              </span>
            ))}
          </div>
        </div>

        <canvas ref={canvasRef} className={styles.particles} aria-hidden="true" />

        <ol ref={listRef} className={styles.steps}>
          {WORKFLOW_STEPS.map((step, i) => (
            <li key={step.title} className={styles.step} data-active={i === 0 || undefined}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d={step.icon} />
              </svg>
              <div className={styles.body}>
                <p className={styles.label}>Step {pad(i + 1)}</p>
                <h3 className={styles.title}>{step.title}</h3>
                <p className={styles.text}>{step.description}</p>
                <ul className={styles.tags} aria-label="Includes">
                  {step.tags.map((tag) => (
                    <li key={tag} className={styles.tag}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
