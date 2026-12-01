import heartUrl from '../../../assets/images/about/icon-heart.svg'
import lightbulbUrl from '../../../assets/images/about/icon-lightbulb.svg'
import targetUrl from '../../../assets/images/about/icon-target.svg'

/**
 * The four value cards (Figma 251:191 … 251:190), in reading order. `iconBox`
 * places each Figma icon export inside its 71px frame as in the design
 * (left, top, width, height in % of the frame).
 */
export interface Value {
  key: string
  title: string
  text: string
  icon: string
  iconBox: [number, number, number, number]
}

const LIGHTBULB_BOX: [number, number, number, number] = [5.1, 4, 90.2, 92]
const FULL_BOX: [number, number, number, number] = [0, 0, 100, 100]

export const VALUES: Value[] = [
  {
    key: 'creativity',
    title: 'Creativity',
    text: 'Turning ideas into unique and meaningful digital experiences.',
    icon: lightbulbUrl,
    iconBox: LIGHTBULB_BOX,
  },
  {
    key: 'problem-solving',
    title: 'Problem Solving',
    text: 'Finding simple and effective solutions to real challenges.',
    icon: targetUrl,
    iconBox: FULL_BOX,
  },
  {
    key: 'user-centered',
    title: 'User-Centered',
    text: 'Designing with people in mind to create better, more inclusive experiences.',
    icon: heartUrl,
    iconBox: FULL_BOX,
  },
  {
    key: 'continuous-learning',
    title: 'Continuous Learning',
    text: 'Always exploring, improving and pushing myself to grow.',
    icon: lightbulbUrl,
    iconBox: LIGHTBULB_BOX,
  },
]
