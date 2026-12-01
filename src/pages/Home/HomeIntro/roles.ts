/** A point in the 1728 × 1117 Figma frame ("Home S2"). */
type DesignPoint = readonly [x: number, y: number]

export interface RoleGroupData {
  number: string
  title: string
  accent: string
  /** Gradient used for the accent word (Figma uses a softer gold on "DEVELOPER"). */
  accentGradient: 'gold' | 'gold-soft'
  skills: readonly string[]
  /** Desktop placement of each part, from the Figma frame. */
  layout: { number: DesignPoint; heading: DesignPoint; rule: DesignPoint; skills: DesignPoint }
}

/** The four professional role groups, in reveal order. */
export const ROLE_GROUPS: readonly RoleGroupData[] = [
  {
    number: '01',
    title: 'UI/UX',
    accent: 'DESIGNER',
    accentGradient: 'gold',
    skills: ['User Research', 'Wireframing', 'Prototyping', 'Visual Design'],
    layout: { number: [399, 210], heading: [84, 222], rule: [71, 405], skills: [91, 401] },
  },
  {
    number: '02',
    title: 'FRONTEND',
    accent: 'DEVELOPER',
    accentGradient: 'gold-soft',
    skills: ['HTML', 'CSS', 'JavaScript', 'React.js'],
    layout: { number: [1136, 149], heading: [1215, 161], rule: [1195, 343], skills: [1215, 340] },
  },
  {
    number: '03',
    title: 'CREATIVE',
    accent: 'CREATOR',
    accentGradient: 'gold',
    skills: ['Digital Content', 'Branding', '3D Design', 'Creative Direction'],
    layout: { number: [170, 626], heading: [248, 638], rule: [228, 818], skills: [249, 817] },
  },
  {
    number: '04',
    title: 'DIGITAL',
    accent: 'DESIGNER',
    accentGradient: 'gold',
    skills: ['Interfaces', 'Brand Identity', 'Web Design', 'Creative Visuals'],
    layout: { number: [1370, 677], heading: [1055, 689], rule: [1031, 875], skills: [1052, 868] },
  },
]
