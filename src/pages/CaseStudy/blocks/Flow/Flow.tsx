import { gsap } from 'gsap'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { FlowEdge, FlowNode } from '../../../../data/caseStudies/types'
import { MOTION_QUERY, useMotion } from '../../motion'
import { route, type Box, type Route } from './route'
import styles from './Flow.module.css'

interface FlowProps {
  cols: number
  rows: number
  nodes: FlowNode[]
  edges: FlowEdge[]
}

interface Layout {
  width: number
  height: number
  routes: Route[]
}

export function Flow({ cols, rows, nodes, edges }: FlowProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<Layout | null>(null)

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const measure = () => {
      const boxes = new Map<string, Box>()
      nodes.forEach((node) => {
        const element = canvas.querySelector<HTMLElement>(`[data-node="${node.id}"]`)
        if (!element) return
        boxes.set(node.id, {
          x: element.offsetLeft,
          y: element.offsetTop,
          w: element.offsetWidth,
          h: element.offsetHeight,
          col: node.col,
          row: node.row,
        })
      })
      const routes = edges.flatMap((edge) => {
        const from = boxes.get(edge.from)
        const to = boxes.get(edge.to)
        return from && to ? [route(from, to)] : []
      })
      setLayout({ width: canvas.offsetWidth, height: canvas.offsetHeight, routes })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(canvas)
    const images = Array.from(canvas.querySelectorAll('img'))
    images.forEach((image) => image.addEventListener('load', measure))
    return () => {
      observer.disconnect()
      images.forEach((image) => image.removeEventListener('load', measure))
    }
  }, [nodes, edges])

  useMotion(
    rootRef,
    (mm, root) => {
      if (!layout) return
      mm.add(MOTION_QUERY, () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root, start: 'top 75%', end: 'bottom 70%', scrub: 0.5 },
        })
        const shown = new Set<string>()
        const showNode = (id: string, at: number | string) => {
          if (shown.has(id)) return
          shown.add(id)
          timeline.fromTo(
            root.querySelector(`[data-node="${id}"]`),
            { autoAlpha: 0, scale: 0.85, y: 16 },
            { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' },
            at,
          )
        }
        if (nodes[0]) showNode(nodes[0].id, 0)
        edges.forEach((edge, index) => {
          showNode(edge.from, '>')
          timeline.fromTo(`[data-edge="${index}"]`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, '>-0.1')
          timeline.fromTo(`[data-arrow="${index}"], [data-label="${index}"]`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, '>-0.05')
          showNode(edge.to, '<')
        })
        nodes.forEach((node) => showNode(node.id, '>'))
      })
    },
    [layout],
  )

  const grid = { '--cols': cols, '--rows': rows } as CSSProperties

  return (
    <div ref={rootRef} className={styles.scroller}>
      <div className="container">
        <div ref={canvasRef} className={styles.canvas} style={grid}>
          {layout && (
            <svg
              className={styles.wires}
              width={layout.width}
              height={layout.height}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              aria-hidden="true"
            >
              {layout.routes.map((item, index) => (
                <g key={index}>
                  <path d={item.d} className={styles.wire} pathLength={1} data-edge={index} />
                  <path d={item.arrow} className={styles.arrow} data-arrow={index} />
                </g>
              ))}
            </svg>
          )}
          {layout &&
            edges.map((edge, index) => {
              const label = layout.routes[index]?.label
              return edge.label && label ? (
                <span
                  key={`label-${index}`}
                  className={styles.edgeLabel}
                  style={{ left: label.x, top: label.y }}
                  data-label={index}
                >
                  {edge.label}
                </span>
              ) : null
            })}
          {nodes.map((node) => (
            <div
              key={node.id}
              className={styles.node}
              data-kind={node.kind}
              data-node={node.id}
              style={{ gridColumn: node.col, gridRow: node.row }}
            >
              {node.image && (
                <img
                  className={styles.thumb}
                  src={node.image.src}
                  width={node.image.width}
                  height={node.image.height}
                  alt={node.image.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              )}
              <span className={styles.label}>{node.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
