import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { SectionLabel } from '../../components/SectionLabel/SectionLabel'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { fetchPublishedProjects } from '../../services/projects'
import { boxWithin } from '../../utils/layout'
import { buildSiteTree, countNodes, parentMap, type SiteNode } from './siteTree'
import styles from './Sitemap.module.css'

gsap.registerPlugin(ScrollTrigger)

interface Edge {
  id: string
  child: string
  depth: number
  d: string
}

const LEGEND = [
  { kind: 'primary', label: 'Main pages' },
  { kind: 'supporting', label: 'Supporting pages' },
  { kind: 'project', label: 'Project details' },
  { kind: 'case', label: 'Case studies' },
  { kind: 'flow', label: 'Part of a flow' },
] as const

const TITLE = ['Site', 'map.']
const pad = (value: number) => String(value).padStart(2, '0')

export function SitemapPage() {
  const pageRef = useRef<HTMLElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const { isRevealed } = useRootOutletContext()
  const { pathname } = useLocation()
  const projects = useAsyncData(fetchPublishedProjects, 'published-projects')
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set())
  const [hovered, setHovered] = useState<string | null>(null)
  const [edges, setEdges] = useState<Edge[]>([])
  const [size, setSize] = useState({ width: 0, height: 0 })

  const tree = useMemo(() => buildSiteTree(projects.data ?? []), [projects.data])
  const parents = useMemo(() => parentMap(tree), [tree])
  const counts = useMemo(() => countNodes(tree), [tree])

  const trail = useMemo(() => {
    const ids = new Set<string>()
    let current = hovered
    while (current) {
      ids.add(current)
      current = parents.get(current) ?? null
    }
    return ids
  }, [hovered, parents])

  const measure = useCallback(() => {
    const map = mapRef.current
    if (!map) return
    const next: Edge[] = []
    map.querySelectorAll<HTMLElement>('[data-node]').forEach((childNode) => {
      const childId = childNode.dataset.node ?? ''
      const parentId = parents.get(childId)
      if (!parentId) return
      const parentNode = map.querySelector<HTMLElement>(`[data-node="${parentId}"]`)
      if (!parentNode) return
      const from = boxWithin(parentNode, map)
      const to = boxWithin(childNode, map)
      const fromRight = from.left + from.width
      const toMidY = to.top + to.height / 2
      let d: string
      if (to.left >= fromRight - 2) {
        const fromMidY = from.top + from.height / 2
        const bend = Math.max(18, (to.left - fromRight) * 0.55)
        d = `M${fromRight} ${fromMidY}C${fromRight + bend} ${fromMidY} ${to.left - bend} ${toMidY} ${to.left} ${toMidY}`
      } else {
        const x = from.left + 14
        const y = from.top + from.height
        d = `M${x} ${y}V${toMidY - 8}Q${x} ${toMidY} ${x + 8} ${toMidY}H${to.left}`
      }
      next.push({ id: `${parentId}>${childId}`, child: childId, depth: Number(childNode.dataset.depth ?? 0), d })
    })
    setSize({ width: map.offsetWidth, height: map.offsetHeight })
    setEdges(next)
  }, [parents])

  useLayoutEffect(() => {
    const map = mapRef.current
    if (!map) return
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(map)
    void document.fonts.ready.then(measure)
    return () => resize.disconnect()
  }, [measure, collapsed, tree])

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const letters = page.querySelectorAll('[data-sitemap="word"]')
      const fades = page.querySelectorAll('[data-sitemap="fade"]')
      if (!isRevealed) {
        gsap.set(letters, { yPercent: 120 })
        gsap.set(fades, { autoAlpha: 0, y: 16 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(letters, { yPercent: 120 }, { yPercent: 0, duration: 1.3, stagger: 0.1 })
        .fromTo(fades, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07 }, 0.3)
    })
    return () => mm.revert()
  }, [isRevealed])

  const ready = edges.length > 0 && isRevealed && projects.status !== 'loading'
  useLayoutEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const trigger = { trigger: map, start: 'top 80%', once: true }
      map.querySelectorAll<HTMLElement>('[data-node]').forEach((node) => {
        const depth = Number(node.dataset.depth ?? 0)
        gsap.fromTo(
          node,
          { autoAlpha: 0, x: -18, clipPath: 'inset(0% 100% 0% 0%)' },
          {
            autoAlpha: 1,
            x: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.9,
            ease: 'expo.out',
            delay: depth * 0.22 + Math.random() * 0.08,
            clearProps: 'clipPath,transform',
            scrollTrigger: trigger,
          },
        )
      })
      map.querySelectorAll<SVGPathElement>('[data-edge]').forEach((path) => {
        const depth = Number(path.dataset.edge)
        gsap.fromTo(
          path,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut', delay: (depth - 1) * 0.22 + 0.15, scrollTrigger: trigger },
        )
      })
    })
    return () => mm.revert()
  }, [ready])

  const toggle = (id: string) =>
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const renderNode = (node: SiteNode, depth: number) => {
    const isCollapsed = collapsed.has(node.id)
    const lit = trail.has(node.id)
    const content = (
      <>
        {node.image && <img className={styles.thumb} src={node.image} alt="" loading="lazy" decoding="async" />}
        <span className={styles.label}>{node.label}</span>
        {node.note && <span className={styles.note}>{node.note}</span>}
      </>
    )
    const common = {
      className: styles.node,
      'data-node': node.id,
      'data-depth': depth,
      'data-kind': node.kind,
      'data-lit': lit || undefined,
      onPointerEnter: () => setHovered(node.id),
      onFocus: () => setHovered(node.id),
    }
    return (
      <li key={node.id} className={styles.branch} data-kind={node.kind}>
        <div className={styles.nodeRow}>
          {node.to ? (
            <Link {...common} to={node.to} aria-current={pathname === node.to ? 'page' : undefined} data-cursor="Open">
              {content}
            </Link>
          ) : (
            <span {...common} tabIndex={node.kind === 'flow' ? 0 : undefined}>
              {content}
            </span>
          )}
          {node.collapsible && (
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={!isCollapsed}
              aria-controls={`branch-${node.id}`}
              onClick={() => toggle(node.id)}
            >
              <span className="visually-hidden">{isCollapsed ? `Show ${node.label}` : `Hide ${node.label}`}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10" />
                {isCollapsed && <path d="M8 3v10" />}
              </svg>
            </button>
          )}
        </div>
        {node.children && !isCollapsed && (
          <ul id={`branch-${node.id}`} className={styles.children}>
            {node.children.map((child) => renderNode(child, depth + 1))}
          </ul>
        )}
      </li>
    )
  }

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Sitemap — Reem Samy</title>
      <section className={`container ${styles.hero}`} aria-labelledby="sitemap-title">
        <div data-sitemap="fade">
          <SectionLabel>Every page, one view</SectionLabel>
        </div>
        <h1 id="sitemap-title" className={styles.title}>
          {TITLE.map((word, index) => (
            <span key={word} className={styles.mask}>
              <span className={index === 1 ? 'text-accent' : undefined} data-sitemap="word">
                {word}
              </span>
            </span>
          ))}
        </h1>
        <div className={styles.meta}>
          <p className={styles.intro} data-sitemap="fade">
            How the portfolio fits together, from the home page down to every project and its case study. Hover a page
            to trace its path home, or select it to go there.
          </p>
          <dl className={styles.stats} data-sitemap="fade">
            <div>
              <dt>Pages</dt>
              <dd>{pad(counts.pages)}</dd>
            </div>
            <div>
              <dt>Projects</dt>
              <dd>{pad(counts.projects)}</dd>
            </div>
            <div>
              <dt>Case studies</dt>
              <dd>{pad(counts.cases)}</dd>
            </div>
          </dl>
        </div>
        <ul className={styles.legend} aria-label="Legend" data-sitemap="fade">
          {LEGEND.map((item) => (
            <li key={item.kind} data-kind={item.kind}>
              <span className={styles.swatch} aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      <section className={`container ${styles.mapSection}`} aria-label="Site structure">
        {projects.status === 'error' && (
          <p className={styles.status} role="status">
            The project list couldn’t load, so individual projects are missing below.
          </p>
        )}
        <div ref={mapRef} className={styles.map} data-hovering={hovered ? '' : undefined} onPointerLeave={() => setHovered(null)}>
          <svg className={styles.lines} width={size.width} height={size.height} aria-hidden="true">
            {edges.map((edge) => (
              <g key={edge.id} data-lit={trail.has(edge.child) || undefined}>
                <path className={styles.edge} d={edge.d} pathLength={1} data-edge={edge.depth} />
                <path className={styles.pulse} d={edge.d} />
              </g>
            ))}
          </svg>
          <ul className={styles.tree} aria-label="Pages">
            {renderNode(tree, 0)}
          </ul>
        </div>
      </section>
    </main>
  )
}
