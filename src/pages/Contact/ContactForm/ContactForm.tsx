import { gsap } from 'gsap'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '../../../components/Button/Button'
import { ATTACHMENT_UPLOADS_ENABLED, CONTACT_LIMITS, sendContactMessage } from '../../../services/contact'
import fieldStyles from '../shared/Field.module.css'
import { SelectField } from '../SelectField/SelectField'
import { SubmitButton, type SubmitState } from '../SubmitButton/SubmitButton'
import { UploadField } from '../UploadField/UploadField'
import styles from './ContactForm.module.css'

/** The visitor's own timeline (their wish, not a commitment). */
const TIMELINES = ['As soon as possible', 'Within a month', '1–3 months', '3–6 months', 'Flexible / not sure yet']
/** Offered after Reem's services, for anything that doesn't fit them. */
const OTHER_SERVICE = 'Something else'
const MESSAGE_MIN = 20

type TextFieldName = 'name' | 'email' | 'company' | 'phone' | 'budget' | 'message'
type FieldName = TextFieldName | 'service' | 'timeline'
type Values = Record<FieldName, string>

const EMPTY: Values = { name: '', email: '', company: '', phone: '', service: '', budget: '', timeline: '', message: '' }
/** Field order, for moving focus to the first problem. */
const ORDER: FieldName[] = ['name', 'email', 'company', 'phone', 'service', 'budget', 'timeline', 'message']

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^\+?[\d\s().-]{6,20}$/

/** The problem with a field's value, or null. */
function validate(name: FieldName, raw: string): string | null {
  const value = raw.trim()
  switch (name) {
    case 'name':
      if (!value) return 'Please enter your name.'
      if (value.length < 2) return 'Please enter your full name.'
      if (value.length > CONTACT_LIMITS.name) return `Please keep your name under ${CONTACT_LIMITS.name} characters.`
      return null
    case 'email':
      if (!value) return 'Please enter your email address, so I can reply.'
      if (!EMAIL.test(value) || value.length > CONTACT_LIMITS.email) return 'Please enter a valid email address, like name@example.com.'
      return null
    case 'phone':
      return value && !PHONE.test(value) ? 'Please enter a valid phone number, or leave it empty.' : null
    case 'company':
      return value.length > 100 ? 'Please keep this under 100 characters.' : null
    case 'budget':
      return value.length > 60 ? 'Please keep this under 60 characters.' : null
    case 'service':
      return value ? null : 'Please choose the kind of project.'
    case 'message':
      if (!value) return 'Please tell me a little about your project.'
      if (value.length < MESSAGE_MIN) return `A few more words, please (at least ${MESSAGE_MIN} characters).`
      if (value.length > CONTACT_LIMITS.message) return `Please keep the message under ${CONTACT_LIMITS.message} characters.`
      return null
    default:
      return null
  }
}

interface ContactFormProps {
  /** Reem's services (from Supabase); null while they load, empty if they couldn't be loaded. */
  services: string[] | null
}

/**
 * The Contact form (reference: laboiteaslides.fr/contact): fields in two
 * columns, the select, the message and the attachment full width, then the
 * send button. Messages are stored in Supabase (`sendContactMessage`).
 *
 * Validation: a field is checked when it's left and again on every change
 * after that; sending checks everything, says how many fields need
 * attention and moves focus to the first. While a message is sending the
 * form can't be sent again. Only once Supabase has stored the message does
 * the form give way to the confirmation (it can be reset to send another);
 * if sending fails, everything stays as typed with an error and a retry.
 *
 * A hidden "website" field catches form-filling bots: if it's filled, the
 * message is quietly dropped.
 */
export function ContactForm({ services }: ContactFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Values>(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [state, setState] = useState<SubmitState>('idle')
  const [failure, setFailure] = useState<string | null>(null)
  const [summary, setSummary] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<{ name: string; email: string } | null>(null)
  const [honeypot, setHoneypot] = useState('')

  const serviceOptions = services && services.length > 0 ? [...services, OTHER_SERVICE] : [OTHER_SERVICE]
  const errorFor = (name: FieldName) => (touched[name] ? validate(name, values[name]) : null)

  const set = (name: FieldName, value: string) => {
    setValues((current) => ({ ...current, [name]: value }))
    setSummary(null)
  }
  const touch = (name: FieldName) => setTouched((current) => (current[name] ? current : { ...current, [name]: true }))
  const onText = (name: TextFieldName) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set(name, event.target.value)

  // The confirmation rises in once the message is stored.
  useEffect(() => {
    const done = doneRef.current
    if (!sentTo || !done) return
    done.focus({ preventScroll: true })
    done.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.fromTo(
      done.querySelectorAll('[data-done]'),
      { yPercent: 105, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out', stagger: 0.08 },
    )
    return () => {
      tween.kill()
    }
  }, [sentTo])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state !== 'idle') return
    setFailure(null)
    setTouched(Object.fromEntries(ORDER.map((name) => [name, true])))
    const problems = ORDER.filter((name) => validate(name, values[name]))
    if (problems.length > 0 || fileError) {
      const count = problems.length + (fileError ? 1 : 0)
      setSummary(`${count} field${count > 1 ? 's need' : ' needs'} your attention.`)
      const first = problems[0]
      const target = first ? formRef.current?.querySelector<HTMLElement>(`#contact-${first}`) : null
      target?.focus()
      return
    }
    setSummary(null)
    setState('submitting')
    try {
      if (!honeypot) {
        await sendContactMessage({
          name: values.name,
          email: values.email,
          projectType: values.service,
          message: values.message,
          company: values.company,
          phone: values.phone,
          budget: values.budget,
          timeline: values.timeline,
          attachment: file ? { name: file.name, size: file.size } : null,
        })
      }
      setState('success')
      window.setTimeout(() => setSentTo({ name: values.name.trim().split(/\s+/)[0], email: values.email.trim() }), 650)
    } catch {
      setState('idle')
      setFailure('Your message couldn’t be sent. Please check your connection and try again — everything you wrote is still here.')
    }
  }

  const reset = () => {
    setValues(EMPTY)
    setTouched({})
    setFile(null)
    setFileError(null)
    setSentTo(null)
    setState('idle')
    setFailure(null)
    window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('#contact-name')?.focus())
  }

  if (sentTo) {
    return (
      <div ref={doneRef} className={styles.done} tabIndex={-1} role="status" aria-live="polite">
        <span className={styles.doneMask}>
          <span className={styles.doneLabel} data-done>
            Message sent
          </span>
        </span>
        <h2 className={styles.doneTitle}>
          <span className={styles.doneMask}>
            <span data-done>Thank you,</span>
          </span>
          <span className={styles.doneMask}>
            <span className="text-accent" data-done>
              {sentTo.name}.
            </span>
          </span>
        </h2>
        <span className={styles.doneMask}>
          <p className={styles.doneText} data-done>
            Your message is in. I’ll read it and reply to <strong>{sentTo.email}</strong>.
          </p>
        </span>
        <span className={styles.doneMask}>
          <span data-done>
            <Button variant="outline" icon="none" onClick={reset}>
              Send another message
            </Button>
          </span>
        </span>
      </div>
    )
  }

  const text = (
    name: TextFieldName,
    label: string,
    props: { required?: boolean; type?: string; autoComplete?: string; placeholder: string; inputMode?: 'email' | 'tel' | 'text'; maxLength?: number },
  ) => {
    const error = errorFor(name)
    return (
      <div
        className={`${fieldStyles.field} ${styles.cell}`}
        data-filled={values[name] ? '' : undefined}
        data-invalid={error ? '' : undefined}
        data-field
      >
        <label htmlFor={`contact-${name}`} className={fieldStyles.label}>
          {label}
          {props.required ? (
            <span className={fieldStyles.required} aria-hidden="true">
              *
            </span>
          ) : (
            <span className={fieldStyles.optional}>(optional)</span>
          )}
        </label>
        <input
          id={`contact-${name}`}
          name={name}
          className={fieldStyles.control}
          type={props.type ?? 'text'}
          autoComplete={props.autoComplete}
          inputMode={props.inputMode}
          placeholder={props.placeholder}
          maxLength={props.maxLength}
          required={props.required}
          aria-required={props.required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `contact-${name}-error` : undefined}
          value={values[name]}
          onChange={onText(name)}
          onBlur={() => touch(name)}
        />
        {error && (
          <div className={fieldStyles.meta}>
            <p id={`contact-${name}-error`} className={fieldStyles.error}>
              {error}
            </p>
          </div>
        )}
      </div>
    )
  }

  const messageError = errorFor('message')
  const sending = state !== 'idle'

  return (
    <form ref={formRef} className={styles.form} noValidate onSubmit={(event) => void onSubmit(event)} aria-describedby="contact-required-note">
      <fieldset className={styles.fields} disabled={sending}>
        <legend className={styles.legend}>Your project</legend>
        {text('name', 'Full name', { required: true, autoComplete: 'name', placeholder: 'Jane Doe', maxLength: CONTACT_LIMITS.name })}
        {text('email', 'Email address', {
          required: true,
          type: 'email',
          autoComplete: 'email',
          inputMode: 'email',
          placeholder: 'jane@company.com',
          maxLength: CONTACT_LIMITS.email,
        })}
        {text('company', 'Company or brand', { autoComplete: 'organization', placeholder: 'Your company or brand', maxLength: 100 })}
        {text('phone', 'Phone number', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '+20 100 000 0000', maxLength: 20 })}

        <div className={`${styles.cell} ${styles.wide}`} data-field>
          <SelectField
            id="contact-service"
            label="Service / project type"
            required
            options={serviceOptions}
            value={values.service}
            onChange={(value) => {
              set('service', value)
              touch('service')
            }}
            onBlur={() => touch('service')}
            placeholder={services === null ? 'Loading services…' : 'Choose a service'}
            disabled={services === null}
            error={errorFor('service')}
          />
        </div>

        {text('budget', 'Estimated budget', { placeholder: 'A range you have in mind', maxLength: 60 })}
        <div className={styles.cell} data-field>
          <SelectField
            id="contact-timeline"
            label="Project timeline"
            options={TIMELINES}
            value={values.timeline}
            onChange={(value) => set('timeline', value)}
            placeholder="When would you like to start?"
          />
        </div>

        <div
          className={`${fieldStyles.field} ${styles.cell} ${styles.wide}`}
          data-filled={values.message ? '' : undefined}
          data-invalid={messageError ? '' : undefined}
          data-field
        >
          <label htmlFor="contact-message" className={fieldStyles.label}>
            Tell me about your project
            <span className={fieldStyles.required} aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            className={fieldStyles.control}
            placeholder="What are you building, who is it for, and what would you like help with?"
            required
            aria-required
            maxLength={CONTACT_LIMITS.message}
            aria-invalid={messageError ? true : undefined}
            aria-describedby="contact-message-meta"
            value={values.message}
            onChange={onText('message')}
            onBlur={() => touch('message')}
          />
          <div id="contact-message-meta" className={fieldStyles.meta}>
            {messageError && <p className={fieldStyles.error}>{messageError}</p>}
            <p className={fieldStyles.counter} aria-hidden="true">
              {values.message.length} / {CONTACT_LIMITS.message}
            </p>
          </div>
        </div>

        <div className={`${styles.cell} ${styles.wide}`} data-field>
          <UploadField
            id="contact-attachment"
            label="Project reference or attachment"
            file={file}
            onChange={setFile}
            error={fileError}
            onError={setFileError}
            note={
              ATTACHMENT_UPLOADS_ENABLED
                ? undefined
                : 'Files can’t be sent through this form yet. I’ll see the file’s name and ask you for it — or add a link to it in your message.'
            }
          />
        </div>

        {/* Bots fill every field; people never see this one. */}
        <div className={styles.trap} aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>
      </fieldset>

      <div className={styles.footer} data-field>
        <SubmitButton state={state} />
        <p id="contact-required-note" className={styles.note}>
          <span className={fieldStyles.required}>*</span> Required
        </p>
      </div>

      <div className={styles.alerts}>
        {summary && (
          <p className={styles.summary} role="alert">
            {summary}
          </p>
        )}
        {failure && (
          <p className={styles.failure} role="alert">
            {failure}
          </p>
        )}
      </div>
    </form>
  )
}
