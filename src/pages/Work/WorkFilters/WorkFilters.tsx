import type { KeyboardEvent } from 'react'
import type { ProjectCategory } from '../../../services/projects'
import styles from './WorkFilters.module.css'

export interface FilterOption extends ProjectCategory {
  /** Published projects in the category. */
  count: number
}

interface WorkFiltersProps {
  /** Categories that have published projects (from Supabase). */
  options: FilterOption[]
  /** Every published project, for ALL PROJECTS. */
  total: number
  /** The selected category's slug, or null for all projects. */
  active: string | null
  onChange: (slug: string | null) => void
}

/**
 * Category filter: ALL PROJECTS and each category with published work, as a
 * quiet row of mono labels with their project counts. The selected one is
 * orange inside a thin orange frame. Buttons with `aria-pressed`; the arrow
 * keys (and Home / End) move between them.
 */
export function WorkFilters({ options, total, active, onChange }: WorkFiltersProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'))
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (current < 0) return
    event.preventDefault()
    const last = buttons.length - 1
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
            ? (current - 1 + buttons.length) % buttons.length
            : (current + 1) % buttons.length
    buttons[next].focus()
  }

  const items = [{ slug: null, name: 'All projects', count: total }, ...options]

  return (
    <div className={styles.filters} role="group" aria-label="Filter projects by category" onKeyDown={handleKeyDown}>
      {items.map((item) => {
        const selected = item.slug === active
        return (
          <button
            key={item.slug ?? 'all'}
            type="button"
            className={styles.filter}
            aria-pressed={selected}
            onClick={() => onChange(item.slug)}
          >
            {item.name}
            <span className={styles.count} aria-hidden="true">
              {String(item.count).padStart(2, '0')}
            </span>
            <span className="visually-hidden">{`, ${item.count} ${item.count === 1 ? 'project' : 'projects'}`}</span>
          </button>
        )
      })}
    </div>
  )
}
