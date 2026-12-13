import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { DISCIPLINES, TOOLS } from '../../../data/skills'
import { boxWithin } from '../../../utils/layout'
import { BrandLogo } from '../../Resume/ResumeTools/BrandLogo'
import styles from './ToolMap.module.css'

gsap.registerPlugin(ScrollTrigger)

type Focus = { kind: 'tool' | 'discipline'; id: string } | null

interface Link {
  tool: string
  discipline: string
  d: string
}

const LINKS = TOOLS.flatMap((tool) => tool.disciplines.map((discipline) => ({ tool: tool.id, discipline })))

export function ToolMap() {
  const rootRef = useRef<HTMLElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const [focus, setFocus] = useState<Focus>(null)
  const [paths, setPaths] = useState<Link[]>([])
  const [size, setSize] = useState({ width: 0, height: 0 })

  const measure = useCallback(() => {
    const board = boardRef.current
    if (!board) return
    const anchor = (selector: string, side: 'left' | 'right') => {
      const node = board.querySelector<HTMLElement>(selector)
      if (!node) return null
      const box = boxWithin(node, board)
      return { x: side === 'right' ? box.left + box.width : box.left, y: box.top + box.height / 2 }
    }
    const next = LINKS.flatMap(({ tool, discipline }) => {
      const from = anchor(`[data-tool-node="${tool}"]`, 'right')
      const to = anchor(`[data-discipline-node="${discipline}"]`, 'left')
      if (!from || !to) return []
      const bend = (to.x - from.x) * 0.5
      return [{ tool, discipline, d: `M${from.x} ${from.y}C${from.x + bend} ${from.y} ${to.x - bend} ${to.y} ${to.x} ${to.y}` }]
    })
    setSize({ width: board.offsetWidth, height: board.offsetHeight })
    setPaths(next)
  }, [])

  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(board)
    return () => resize.disconnect()
  }, [measure])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || paths.length === 0) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = root.querySelectorAll('[data-map="line"]')
      const nodes = root.querySelectorAll('[data-map="node"]')
      const enter = { trigger: boardRef.current, start: 'top 70%', once: true }
      gsap.fromTo(lines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.04, delay: 0.3, scrollTrigger: enter })
      gsap.fromTo(nodes, { autoAlpha: 0, x: (_index: number, node: HTMLElement) => (node.dataset.side === 'tool' ? -30 : 30) }, { autoAlpha: 1, x: 0, duration: 0.9, ease: 'expo.out', stagger: 0.04, scrollTrigger: enter })
    })
    return () => mm.revert()
  }, [paths.length])

  const linked = (link: { tool: string; discipline: string }) =>
    focus !== null && (focus.kind === 'tool' ? link.tool === focus.id : link.discipline === focus.id)
  const lit = (kind: 'tool' | 'discipline', id: string) => {
    if (!focus) return false
    if (focus.kind === kind) return focus.id === id
    return LINKS.some((link) => linked(link) && (kind === 'tool' ? link.tool === id : link.discipline === id))
  }
  const current = focus?.kind === 'tool' ? TOOLS.find((tool) => tool.id === focus.id) : null
  const currentDiscipline = focus?.kind === 'discipline' ? DISCIPLINES.find((item) => item.id === focus.id) : null

  return (
    <section ref={rootRef} className={`container ${styles.section}`} aria-labelledby="toolmap-title">
      <div className={styles.head}>
        <div className={styles.headText}>
          <SectionLabel>The toolkit</SectionLabel>
          <h2 id="toolmap-title" className={styles.heading}>
            <span className={styles.mask}>
              <span data-reveal="line">Every tool,</span>
            </span>{' '}
            <span className={styles.mask}>
              <span className="text-accent" data-reveal="line">
                connected.
              </span>
            </span>
          </h2>
        </div>
        <p className={styles.readout} aria-live="polite">
          {current ? (
            <>
              <b>{current.name}</b> {current.use}.
            </>
          ) : currentDiscipline ? (
            <>
              <b>{currentDiscipline.title}</b> uses {currentDiscipline.tools.length === 1 ? 'one tool' : `${currentDiscipline.tools.length} tools`}.
            </>
          ) : (
            'Hover or select a tool to see where it fits in my work.'
          )}
        </p>
      </div>

      <div ref={boardRef} className={styles.board} data-focus={focus ? '' : undefined} onPointerLeave={() => setFocus(null)}>
        <svg className={styles.lines} width={size.width} height={size.height} aria-hidden="true">
          {paths.map((link) => (
            <g key={`${link.tool}-${link.discipline}`} data-lit={linked(link) || undefined}>
              <path className={styles.base} d={link.d} pathLength={1} data-map="line" />
              <path className={styles.flow} d={link.d} />
            </g>
          ))}
        </svg>

        <ul className={styles.tools} aria-label="Tools">
          {TOOLS.map((tool) => (
            <li key={tool.id}>
              <button
                type="button"
                className={styles.node}
                data-map="node"
                data-side="tool"
                data-tool-node={tool.id}
                data-lit={lit('tool', tool.id) || undefined}
                aria-pressed={focus?.kind === 'tool' && focus.id === tool.id}
                onPointerEnter={() => setFocus({ kind: 'tool', id: tool.id })}
                onFocus={() => setFocus({ kind: 'tool', id: tool.id })}
                onClick={() => setFocus({ kind: 'tool', id: tool.id })}
              >
                <span className={styles.mark}>
                  <BrandLogo brand={tool.id} />
                </span>
                <span className={styles.name}>{tool.name}</span>
              </button>
            </li>
          ))}
        </ul>

        <ul className={styles.disciplines} aria-label="Disciplines">
          {DISCIPLINES.map((discipline, index) => (
            <li key={discipline.id}>
              <button
                type="button"
                className={`${styles.node} ${styles.disciplineNode}`}
                data-map="node"
                data-side="discipline"
                data-discipline-node={discipline.id}
                data-lit={lit('discipline', discipline.id) || undefined}
                aria-pressed={focus?.kind === 'discipline' && focus.id === discipline.id}
                onPointerEnter={() => setFocus({ kind: 'discipline', id: discipline.id })}
                onFocus={() => setFocus({ kind: 'discipline', id: discipline.id })}
                onClick={() => setFocus({ kind: 'discipline', id: discipline.id })}
              >
                <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.name}>{discipline.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
