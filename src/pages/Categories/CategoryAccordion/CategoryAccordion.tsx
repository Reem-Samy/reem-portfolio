import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { DotArt } from '../../../components/DotArt/DotArt'
import { CATEGORY_ART, FALLBACK_ART } from '../../../components/DotArt/illustrations'
import { ROUTES } from '../../../config/navigation'
import type { CategoryEntry } from '../../../services/categories'
import styles from './CategoryAccordion.module.css'

interface CategoryAccordionProps {
  categories: CategoryEntry[]
}

const ACTIVE_SHARE = 0.5
const pad = (value: number) => String(value).padStart(2, '0')

export function CategoryAccordion({ categories }: CategoryAccordionProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const pressRef = useRef<{ index: number; wasActive: boolean } | null>(null)
  const count = categories.length
  const grow = count > 1 ? (ACTIVE_SHARE * (count - 1)) / (1 - ACTIVE_SHARE) : 1

  const handlePointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const list = listRef.current
    if (!list || event.pointerType === 'touch') return
    const rect = list.getBoundingClientRect()
    list.style.setProperty('--mx', (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3))
    list.style.setProperty('--my', (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3))
  }

  const handlePointerLeave = () => {
    listRef.current?.style.setProperty('--mx', '0')
    listRef.current?.style.setProperty('--my', '0')
  }

  const handlePointerDown = (index: number) => (event: PointerEvent<HTMLAnchorElement>) => {
    pressRef.current = { index, wasActive: index === active || event.pointerType !== 'touch' }
  }

  const handleClick = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    const press = pressRef.current
    pressRef.current = null
    if (press && press.index === index && press.wasActive) return
    if (!press && index === active) return
    event.preventDefault()
    setActive(index)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? count - 1
          : event.key === 'ArrowRight' || event.key === 'ArrowDown'
            ? (active + 1) % count
            : (active - 1 + count) % count
    setActive(next)
    listRef.current?.querySelectorAll<HTMLAnchorElement>('a')[next]?.focus()
  }

  return (
    <ul
      ref={listRef}
      className={styles.panels}
      aria-label="Project categories"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
    >
      {categories.map((category, index) => {
        const isActive = index === active
        const total = category.projects.length
        const side = Math.max(-1.5, Math.min(1.5, index - active))
        return (
          <li
            key={category.slug}
            className={styles.panel}
            data-active={isActive || undefined}
            data-intro=""
            style={{ '--grow': isActive ? grow : 1, '--side': side } as CSSProperties}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') setActive(index)
            }}
          >
            <Link
              to={ROUTES.projectsIn(category.slug)}
              className={styles.link}
              onPointerDown={handlePointerDown(index)}
              onClick={handleClick(index)}
              onFocus={() => setActive(index)}
              data-cursor="Explore"
            >
              <span className={styles.glow} aria-hidden="true" />
              <span className={styles.art} aria-hidden="true">
                <DotArt
                  shapes={CATEGORY_ART[category.slug] ?? FALLBACK_ART}
                  active={isActive}
                  reveal="view"
                  revealDelay={0.35 + index * 0.12}
                  fit={0.86}
                />
              </span>

              <span className={styles.top}>
                <span className={styles.number}>{pad(index + 1)}</span>
                <span className={styles.count}>
                  <b>{pad(total)}</b> {total === 1 ? 'project' : 'projects'}
                </span>
              </span>

              <span className={styles.vertical} aria-hidden="true">
                {category.name}
              </span>

              <span className={styles.body}>
                <span className={styles.title}>{category.name}</span>
                {category.description && <span className={styles.description}>{category.description}</span>}
                <span className={styles.cta}>
                  Explore {total === 1 ? 'the project' : `${total} projects`}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17 17 7M8.5 7H17v8.5" />
                  </svg>
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
