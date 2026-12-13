import type { ReactNode } from 'react'
import type { WireItem, Wireframe } from '../../../../data/caseStudies/types'
import styles from './WireSvg.module.css'

interface WireSvgProps {
  frame: Wireframe
  className?: string
}

const WIDTH = 1000

function shapes(item: WireItem, height: number, key: number): ReactNode {
  const x = item.x * 10
  const y = (item.y / 100) * height
  const w = item.w * 10
  const h = (item.h / 100) * height
  const common = { pathLength: 1, 'data-wire': true }
  const lines = (count: number, thick: boolean) =>
    Array.from({ length: count }, (_, index) => {
      const row = h / count
      const lineH = Math.max(3, Math.min(thick ? row * 0.62 : row * 0.38, thick ? 40 : 14))
      const lineW = index === count - 1 && count > 1 ? w * 0.62 : w
      return (
        <rect
          key={`${key}-${index}`}
          className={thick ? styles.title : styles.text}
          x={x}
          y={y + row * index + (row - lineH) / 2}
          width={lineW}
          height={lineH}
          rx={lineH / 2}
          {...common}
        />
      )
    })

  switch (item.k) {
    case 'nav':
      return (
        <g key={key}>
          <rect className={styles.box} x={x} y={y} width={w} height={h} rx={6} {...common} />
          <rect className={styles.accentFill} x={x + w * 0.03} y={y + h * 0.3} width={w * 0.09} height={h * 0.4} rx={4} {...common} />
          {Array.from({ length: item.n ?? 4 }, (_, index) => (
            <rect
              key={index}
              className={styles.text}
              x={x + w * (0.42 + index * 0.08)}
              y={y + h * 0.42}
              width={w * 0.055}
              height={Math.max(3, h * 0.16)}
              rx={3}
              {...common}
            />
          ))}
        </g>
      )
    case 'title':
      return <g key={key}>{lines(item.n ?? 1, true)}</g>
    case 'text':
      return <g key={key}>{lines(item.n ?? 3, false)}</g>
    case 'image':
      return (
        <g key={key}>
          <rect className={styles.box} x={x} y={y} width={w} height={h} rx={10} {...common} />
          <path className={styles.cross} d={`M ${x} ${y} L ${x + w} ${y + h} M ${x + w} ${y} L ${x} ${y + h}`} {...common} />
        </g>
      )
    case 'button':
      return <rect key={key} className={styles.button} x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 40)} {...common} />
    case 'field':
      return (
        <g key={key}>
          <rect className={styles.box} x={x} y={y} width={w} height={h} rx={8} {...common} />
          <rect className={styles.text} x={x + 14} y={y + h * 0.4} width={w * 0.3} height={Math.max(3, h * 0.2)} rx={3} {...common} />
        </g>
      )
    case 'card':
      return <rect key={key} className={styles.card} x={x} y={y} width={w} height={h} rx={16} {...common} />
    case 'circle':
      return <ellipse key={key} className={styles.box} cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} {...common} />
    case 'icon':
      return <rect key={key} className={styles.accentFill} x={x} y={y} width={w} height={h} rx={Math.min(w, h) / 3} {...common} />
    case 'chart': {
      const points = Array.from({ length: 9 }, (_, index) => {
        const px = x + (w / 8) * index
        const py = y + h * (0.75 - 0.5 * Math.abs(Math.sin(index * 1.3 + item.x)))
        return `${px},${py}`
      }).join(' ')
      return (
        <g key={key}>
          <rect className={styles.box} x={x} y={y} width={w} height={h} rx={10} {...common} />
          <polyline className={styles.line} points={points} {...common} />
        </g>
      )
    }
    case 'donut': {
      const r = Math.min(w, h) / 2
      return (
        <g key={key}>
          <circle className={styles.ring} cx={x + w / 2} cy={y + h / 2} r={r * 0.8} {...common} />
          <circle className={styles.box} cx={x + w / 2} cy={y + h / 2} r={r * 0.48} {...common} />
        </g>
      )
    }
    case 'bars': {
      const count = item.n ?? 6
      const barW = (w / count) * 0.6
      return (
        <g key={key}>
          {Array.from({ length: count }, (_, index) => {
            const barH = h * (0.35 + 0.6 * Math.abs(Math.sin(index * 1.7 + item.y)))
            return (
              <rect
                key={index}
                className={styles.accentFill}
                x={x + (w / count) * index + (w / count - barW) / 2}
                y={y + h - barH}
                width={barW}
                height={barH}
                rx={3}
                {...common}
              />
            )
          })}
        </g>
      )
    }
  }
}

export function WireSvg({ frame, className }: WireSvgProps) {
  const height = WIDTH / frame.ratio
  return (
    <svg
      className={[styles.svg, className].filter(Boolean).join(' ')}
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={`Wireframe: ${frame.name}`}
      style={frame.ground ? { background: frame.ground } : undefined}
    >
      {frame.items.map((item, index) => shapes(item, height, index))}
    </svg>
  )
}
