import graduationUrl from '../../../assets/images/about/icon-graduation.svg'
import laptopUrl from '../../../assets/images/about/icon-laptop.svg'
import rocketUrl from '../../../assets/images/about/icon-rocket.svg'

/**
 * The three journey cards (Figma 251:119 / 251:131 / 251:143). Each Figma icon
 * export carries its own glow padding; `iconBox` places it inside the 71px
 * icon frame exactly as in Figma (left, top, width, height in % of the frame).
 */
export interface JourneyStep {
  key: string
  period: string
  title: string
  text: string
  icon: string
  iconBox: [number, number, number, number]
  /** Where its dot sits on the horizontal timeline (Figma: 5.4%, 37.9%, 70.8% of the line). */
  dotAt: number
}

export const JOURNEY: JourneyStep[] = [
  {
    key: 'student',
    period: '2022 - Present',
    title: 'Digital Arts & Design Student',
    text: 'Exploring design, technology and creative media. Building a strong foundation in visual design, interaction design and digital arts.',
    icon: graduationUrl,
    iconBox: [-11.7, -3.4, 123.4, 102.5],
    dotAt: 5.4,
  },
  {
    key: 'projects',
    period: '2023 - Present',
    title: 'Personal Projects',
    text: 'Creating real-world projects to apply my skills in UI/UX design, frontend development, 3D design and branding.',
    icon: laptopUrl,
    iconBox: [-14.7, 0.6, 129.4, 99.4],
    dotAt: 37.9,
  },
  {
    key: 'learning',
    period: 'Ongoing',
    title: 'Continuous Learning',
    text: 'Always exploring new tools, styles and technologies to improve my skills and create better experiences.',
    icon: rocketUrl,
    iconBox: [-9.6, -9.6, 119.3, 119.2],
    dotAt: 70.8,
  },
]
