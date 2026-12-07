import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import fieldStyles from '../shared/Field.module.css'
import styles from './SelectField.module.css'

interface SelectFieldProps {
  id: string
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder: string
  required?: boolean
  disabled?: boolean
  error?: string | null
  hint?: string
}

/** Characters typed in quick succession jump to the matching option. */
const TYPEAHEAD_RESET = 600

/**
 * A select in the Contact form's field style (reference:
 * laboiteaslides.fr/contact, whose select opens a frosted list under the
 * field and flips its arrow). A button shows the choice; it opens a
 * listbox whose options slide in one after another. The chosen option is
 * orange with a dot.
 *
 * Keyboard (WAI-ARIA select-only combobox): Enter, Space or the arrows
 * open it; the arrows, Home and End move; typing jumps to an option; Enter
 * or Space chooses; Escape or Tab closes. Touch and mouse: tap to open,
 * tap an option, tap outside to close.
 */
export function SelectField({
  id,
  label,
  options,
  value,
  onChange,
  onBlur,
  placeholder,
  required = false,
  disabled = false,
  error,
  hint,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const uid = useId()
  const labelId = `${uid}-label`
  const listId = `${uid}-list`
  const metaId = `${uid}-meta`
  const optionId = (index: number) => `${uid}-option-${index}`
  const selected = options.indexOf(value)

  const openList = (at = selected >= 0 ? selected : 0) => {
    if (disabled || options.length === 0) return
    setActive(at)
    setOpen(true)
  }
  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }
  const choose = (index: number) => {
    const option = options[index]
    if (option !== undefined) onChange(option)
    close()
  }

  // While open: the list takes focus (it carries the active option), and a press outside closes it.
  useEffect(() => {
    if (!open) return
    listRef.current?.focus({ preventScroll: true })
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
        onBlur?.()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, onBlur])

  // Keep the active option in view.
  useEffect(() => {
    if (!open || active < 0) return
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active])

  /** The option starting with what's been typed (keys within TYPEAHEAD_RESET of each other add up); `at` is the key event's time stamp. */
  const typeahead = (key: string, at: number) => {
    const now = at
    typed.current.text = now - typed.current.at > TYPEAHEAD_RESET ? key : typed.current.text + key
    typed.current.at = now
    const match = options.findIndex((option) => option.toLowerCase().startsWith(typed.current.text.toLowerCase()))
    return match
  }

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList(event.key === 'ArrowUp' ? Math.max(0, selected >= 0 ? selected : options.length - 1) : undefined)
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const match = typeahead(event.key, event.timeStamp)
      if (match >= 0) onChange(options[match])
    }
  }

  const onListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((index) => Math.min(last, index + 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((index) => Math.max(0, index - 1))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(last)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(active)
        break
      case 'Escape':
        event.preventDefault()
        close()
        break
      case 'Tab':
        setOpen(false)
        onBlur?.()
        break
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const match = typeahead(event.key, event.timeStamp)
          if (match >= 0) setActive(match)
        }
    }
  }

  return (
    <div
      ref={rootRef}
      className={`${fieldStyles.field} ${styles.root}`}
      data-filled={value ? '' : undefined}
      data-invalid={error ? '' : undefined}
      data-open={open ? '' : undefined}
    >
      <span id={labelId} className={fieldStyles.label}>
        {label}
        {required ? (
          <span className={fieldStyles.required} aria-hidden="true">
            *
          </span>
        ) : (
          <span className={fieldStyles.optional}>(optional)</span>
        )}
      </span>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        className={`${fieldStyles.control} ${styles.trigger}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? metaId : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKeyDown}
        onBlur={(event) => {
          if (!open && !rootRef.current?.contains(event.relatedTarget)) onBlur?.()
        }}
      >
        <span className={value ? styles.value : styles.placeholder}>{value || placeholder}</span>
        <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 6 8 10.5 12.5 6" />
        </svg>
      </button>

      <ul
        ref={listRef}
        id={listId}
        className={styles.list}
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        onKeyDown={onListKeyDown}
        hidden={!open}
      >
        {options.map((option, index) => (
          <li
            key={option}
            id={optionId(index)}
            role="option"
            className={styles.option}
            aria-selected={option === value}
            data-active={index === active ? '' : undefined}
            style={{ '--i': index } as CSSProperties}
            onPointerMove={() => setActive(index)}
            onClick={() => choose(index)}
          >
            <span className={styles.dot} aria-hidden="true" />
            {option}
          </li>
        ))}
      </ul>

      {(error || hint) && (
        <div id={metaId} className={fieldStyles.meta}>
          {error ? <p className={fieldStyles.error}>{error}</p> : <p className={fieldStyles.hint}>{hint}</p>}
        </div>
      )}
    </div>
  )
}
