/**
 * My Workflow content (Reem's five stages, supplied with the section brief).
 *
 * `icon` is line-icon path data on a 24 × 24 grid: the particle field
 * strokes it and samples the stroke into dots (see particleField.ts), and
 * the reduced-motion list draws it as a plain SVG icon.
 */
export interface WorkflowStep {
  title: string
  description: string
  /** Short keywords from the description, shown as framed tags. */
  tags: string[]
  icon: string
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    title: 'Intro Call',
    description: 'Discuss the project requirements, target audience, objectives, budget, and timeline.',
    tags: ['Requirements', 'Goals', 'Timeline'],
    // A speech bubble.
    icon: 'M4 5h16v10.5h-8.5L7 19.5v-4H4Z',
  },
  {
    title: 'Scope & Quote',
    description: 'Define the project scope, deliverables, schedule, and estimated cost before development begins.',
    tags: ['Scope', 'Deliverables', 'Estimate'],
    // A document with a check mark and two lines of text.
    icon: 'M5.5 3h13v18h-13Z M8.8 9.6l2 2 4.4-4.4 M8.8 14.8h6.4 M8.8 17.6h4',
  },
  {
    title: 'Design',
    description:
      'Create user flows, wireframes, interactive prototypes, and final visual designs in Figma, incorporating feedback.',
    tags: ['Wireframes', 'Prototypes', 'Figma'],
    // A wireframe layout: two stacked panels beside a tall one.
    icon: 'M3.5 4h7.5v8h-7.5Z M3.5 14.5h7.5v5.5h-7.5Z M13.5 4h7v16h-7Z',
  },
  {
    title: 'Build',
    description:
      'Translate the approved design into a functional, responsive website, followed by usability, accessibility, and technical testing.',
    tags: ['Responsive', 'Accessibility', 'Testing'],
    // Code brackets.
    icon: 'M8.6 7.2 3.8 12l4.8 4.8 M15.4 7.2l4.8 4.8-4.8 4.8',
  },
  {
    title: 'Launch & Support',
    description:
      'Prepare the final deployment, deliver the completed project, and provide appropriate post-launch assistance.',
    tags: ['Deployment', 'Handover', 'Support'],
    // A rocket: body, window, fins and exhaust.
    icon:
      'M12 2.5c3 2.4 4.6 5.6 4.6 9.6L14.4 16h-4.8l-2.2-3.9c0-4 1.6-7.2 4.6-9.6Z M10.4 9.4a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0 M9.6 16l-2.4 3.5 M14.4 16l2.4 3.5 M12 17.6v3.9',
  },
]
