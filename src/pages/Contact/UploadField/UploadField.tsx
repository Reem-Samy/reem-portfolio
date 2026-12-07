import { useId, useRef, useState, type DragEvent } from 'react'
import fieldStyles from '../shared/Field.module.css'
import styles from './UploadField.module.css'

/** Files a visitor may attach: briefs, references, guidelines, screenshots. */
const ATTACHMENT_TYPES = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.doc', '.docx', '.ppt', '.pptx']
const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

/** Why a file can't be attached, or null when it can. */
function attachmentError(file: File) {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  if (!ATTACHMENT_TYPES.includes(extension)) return 'This file type isn’t supported. Use PDF, PNG, JPG, WEBP, DOC(X) or PPT(X).'
  if (file.size > ATTACHMENT_MAX_BYTES) return `This file is ${formatSize(file.size)}. Files can be up to 10 MB.`
  if (file.size === 0) return 'This file is empty.'
  return null
}

interface UploadFieldProps {
  id: string
  label: string
  file: File | null
  onChange: (file: File | null) => void
  error?: string | null
  onError: (message: string | null) => void
  /** Shown under the field (for example, that files aren't sent yet). */
  note?: string
  disabled?: boolean
}

/**
 * The Contact form's attachment field (reference: laboiteaslides.fr/contact,
 * a field-shaped "add a file" pill with a paper-clip icon). Click, or press
 * Enter / Space, to choose a file, or drop one on it; while a file is
 * dragged over, the field lights orange. A chosen file shows its name and
 * size with a remove button; a file of the wrong type or size is refused
 * with a message, and the field stays empty.
 */
export function UploadField({ id, label, file, onChange, error, onError, note, disabled = false }: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const depth = useRef(0)
  const metaId = `${useId()}-meta`

  const take = (next: File | undefined) => {
    if (!next) return
    const problem = attachmentError(next)
    onError(problem)
    onChange(problem ? null : next)
  }
  const remove = () => {
    onChange(null)
    onError(null)
    if (inputRef.current) inputRef.current.value = ''
    inputRef.current?.focus()
  }

  const onDragEnter = (event: DragEvent) => {
    if (disabled || !event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    depth.current += 1
    setDragging(true)
  }
  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setDragging(false)
  }
  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    if (!disabled) take(event.dataTransfer.files[0])
  }

  return (
    <div
      className={`${fieldStyles.field} ${styles.root}`}
      data-filled={file ? '' : undefined}
      data-invalid={error ? '' : undefined}
    >
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
        <span className={fieldStyles.optional}>(optional)</span>
      </label>
      <div
        className={`${fieldStyles.control} ${styles.zone}`}
        data-dragging={dragging ? '' : undefined}
        data-has-file={file ? '' : undefined}
        onDragEnter={onDragEnter}
        onDragOver={(event) => {
          if (!disabled && event.dataTransfer.types.includes('Files')) event.preventDefault()
        }}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          className={styles.input}
          accept={ATTACHMENT_TYPES.join(',')}
          aria-describedby={metaId}
          aria-invalid={error ? true : undefined}
          disabled={disabled}
          onChange={(event) => take(event.target.files?.[0])}
        />
        <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M13.6 9.2 9.1 13.7a3 3 0 0 1-4.2-4.2l5.3-5.3a2 2 0 0 1 2.8 2.8l-5.2 5.2a1 1 0 0 1-1.4-1.4l4.6-4.6" />
        </svg>
        {file ? (
          <span className={styles.file}>
            <span className={styles.name}>{file.name}</span>
            <span className={styles.size}>{formatSize(file.size)}</span>
          </span>
        ) : (
          <span className={styles.prompt}>
            <span className={styles.action}>{dragging ? 'Drop the file here' : 'Add a file'}</span>
            <span className={styles.types}>or drag it here · PDF, image, DOC or PPT · up to 10 MB</span>
          </span>
        )}
        {file && (
          <button type="button" className={styles.remove} onClick={remove} aria-label={`Remove ${file.name}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        )}
      </div>
      <div id={metaId} className={fieldStyles.meta}>
        {error ? <p className={fieldStyles.error}>{error}</p> : note ? <p className={fieldStyles.hint}>{note}</p> : null}
      </div>
    </div>
  )
}
