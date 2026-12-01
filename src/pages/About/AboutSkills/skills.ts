/** The eight skill cards of the About "My Skills" orbit (Figma image 212), in order. */
export type SkillIconName = 'figma' | 'code' | 'palette' | 'cube' | 'pen' | 'tablet' | 'layers' | 'star'

export interface Skill {
  number: string
  title: string
  icon: SkillIconName
  items: string[]
}

export const SKILLS: Skill[] = [
  {
    number: '01',
    title: 'UI/UX Design',
    icon: 'figma',
    items: ['User Research', 'Wireframing', 'Prototyping', 'Visual Design'],
  },
  {
    number: '02',
    title: 'Frontend Development',
    icon: 'code',
    items: ['HTML', 'CSS', 'JavaScript', 'React.js'],
  },
  {
    number: '03',
    title: 'Branding',
    icon: 'palette',
    items: ['Visual Identity', 'Logo Design', 'Brand Systems', 'Creative Direction'],
  },
  {
    number: '04',
    title: '3D Design',
    icon: 'cube',
    items: ['3D Modeling', '3D Animation', '3D Visuals', 'Game Asset Design'],
  },
  {
    number: '05',
    title: 'Digital Design',
    icon: 'pen',
    items: ['Social Media Design', 'Marketing Materials', 'Web Graphics', 'Creative Assets'],
  },
  {
    number: '06',
    title: 'Prototyping',
    icon: 'tablet',
    items: ['Interactive Prototypes', 'User Flows', 'High-Fidelity Design', 'Design Systems'],
  },
  {
    number: '07',
    title: 'Tools',
    icon: 'layers',
    items: ['Figma', 'Adobe Photoshop', 'Adobe Illustrator', 'VS Code', 'Git & GitHub'],
  },
  {
    number: '08',
    title: 'And More',
    icon: 'star',
    items: ['Problem Solving', 'Communication', 'Time Management', 'Continuous Learning'],
  },
]
