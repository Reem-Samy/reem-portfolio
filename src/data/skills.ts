import type { BrandKey } from '../pages/Resume/ResumeTools/brandLogos'

export interface ToolEntry {
  id: BrandKey
  name: string
  use: string
  disciplines: string[]
}

export interface Discipline {
  id: string
  title: string
  summary: string
  skills: string[]
  tools: BrandKey[]
  art: string
}

export interface SoftSkill {
  title: string
  summary: string
  art: string
}

export const DISCIPLINES: Discipline[] = [
  {
    id: 'ui-ux',
    title: 'UI/UX Design',
    summary: 'Interfaces that start with the people who use them: research and structure first, then the visual layer.',
    skills: ['User Research', 'Wireframing', 'Prototyping', 'Visual Design'],
    tools: ['figma'],
    art: 'ui-ux',
  },
  {
    id: 'prototyping',
    title: 'Prototyping & Interaction',
    summary: 'Clickable flows that let an idea be tried and tested before a line of code is written.',
    skills: ['Interactive Prototypes', 'User Flows', 'High-Fidelity Design', 'Design Systems'],
    tools: ['figma'],
    art: 'prototyping',
  },
  {
    id: 'branding',
    title: 'Branding & Visual Identity',
    summary: 'Logos and identity systems built on clear construction and one consistent visual voice.',
    skills: ['Visual Identity', 'Logo Design', 'Brand Systems', 'Creative Direction'],
    tools: ['illustrator', 'photoshop'],
    art: 'branding',
  },
  {
    id: 'graphic',
    title: 'Graphic & Digital Design',
    summary: 'Posters, social media and marketing pieces that carry a brand out into the world.',
    skills: ['Social Media Design', 'Marketing Materials', 'Web Graphics', 'Creative Assets'],
    tools: ['photoshop', 'illustrator'],
    art: 'graphic',
  },
  {
    id: 'web',
    title: 'Web Design',
    summary: 'Responsive layouts designed for every screen size, and tested for usability and accessibility.',
    skills: ['Responsive Layouts', 'Accessibility', 'Usability Testing', 'WordPress Sites'],
    tools: ['figma', 'wordpress'],
    art: 'web',
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    summary: 'Approved designs turned into responsive, modern websites with clean code and smooth interactions.',
    skills: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Git & GitHub'],
    tools: ['vscode', 'html5', 'css3', 'javascript', 'react'],
    art: 'frontend',
  },
  {
    id: '3d',
    title: '3D Design & Motion',
    summary: '3D models, renders and animated visuals, from game assets to models you can explore on the web.',
    skills: ['3D Modeling', '3D Animation', '3D Visuals', 'Game Asset Design', 'Motion Graphics'],
    tools: ['blender'],
    art: '3d',
  },
]

export const TOOLS: ToolEntry[] = [
  { id: 'figma', name: 'Figma', use: 'Interface design, wireframes and interactive prototypes', disciplines: ['ui-ux', 'prototyping', 'web'] },
  { id: 'illustrator', name: 'Adobe Illustrator', use: 'Logos, vector graphics and brand assets', disciplines: ['branding', 'graphic'] },
  { id: 'photoshop', name: 'Adobe Photoshop', use: 'Image editing, mockups and marketing visuals', disciplines: ['branding', 'graphic'] },
  { id: 'blender', name: 'Blender', use: '3D modeling, materials and renders', disciplines: ['3d'] },
  { id: 'wordpress', name: 'WordPress', use: 'Building and managing websites', disciplines: ['web'] },
  { id: 'vscode', name: 'Visual Studio Code', use: 'Writing and organising code', disciplines: ['frontend'] },
  { id: 'html5', name: 'HTML5', use: 'Page structure and semantic markup', disciplines: ['frontend', 'web'] },
  { id: 'css3', name: 'CSS3', use: 'Layout, responsive styles and animation', disciplines: ['frontend', 'web'] },
  { id: 'javascript', name: 'JavaScript', use: 'Interaction and logic', disciplines: ['frontend'] },
  { id: 'react', name: 'React', use: 'Component-based interfaces', disciplines: ['frontend'] },
]

export const SOFT_SKILLS: SoftSkill[] = [
  { title: 'Problem Solving', summary: 'Understanding the problem before designing the answer.', art: 'problem-solving' },
  { title: 'Communication', summary: 'Clear conversations from the intro call to the handover.', art: 'communication' },
  { title: 'Time Management', summary: 'Scope, schedule and deliverables agreed before work begins.', art: 'time-management' },
  { title: 'Continuous Learning', summary: 'New styles, tools and ideas explored with every project.', art: 'continuous-learning' },
]
