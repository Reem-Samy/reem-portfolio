import styles from './AsteriskDisc.module.css'

export type DiscVariant = 'orange' | 'ink' | 'paper'

/**
 * The asterisk (reference: moisez.com contact discs): eight square-ended
 * spokes of slightly uneven length and angle, so it reads hand-cut, drawn on
 * a 100-unit grid centred on 0,0…
 */
const SPOKES =
  'M-4.2 0.4L4.2 -0.4L0.4 -36.2L-7.9 -35.4Z' +
  'M-3.2 -2.8L3.2 2.8L24.8 -22.1L18.5 -27.7Z' +
  'M-0.1 -4.2L0.1 4.2L37.1 2.9L36.8 -5.5Z' +
  'M2.8 -3.2L-2.8 3.2L22.9 25.5L28.4 19.1Z' +
  'M4.2 -0.1L-4.2 0.1L-2.9 36.1L5.5 35.8Z' +
  'M3.1 2.8L-3.1 -2.8L-25.2 21.7L-19.0 27.3Z' +
  'M-0.1 4.2L0.1 -4.2L-34.9 -4.8L-35.1 3.6Z' +
  'M-3.0 2.9L3.0 -2.9L-20.6 -27.4L-26.6 -21.5Z'
/** …around a solid octagonal hub. */
const HUB = 'M11.5 4.8L4.8 11.5L-4.8 11.5L-11.5 4.8L-11.5 -4.8L-4.8 -11.5L4.8 -11.5L11.5 -4.8Z'

/**
 * A round badge with an inner ring and an asterisk, in one of three colour
 * ways: orange with a black asterisk, black with an orange asterisk, or
 * white with a black asterisk. Decorative (the parent hides it from
 * assistive technology).
 */
export function AsteriskDisc({ variant }: { variant: DiscVariant }) {
  return (
    <svg className={styles.disc} data-variant={variant} viewBox="-50 -50 100 100" focusable="false">
      <circle className={styles.face} r="49.4" />
      <circle className={styles.ring} r="44" />
      <path className={styles.mark} d={SPOKES} />
      <path className={styles.mark} d={HUB} />
    </svg>
  )
}
