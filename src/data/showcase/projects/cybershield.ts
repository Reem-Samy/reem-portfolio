import { cybershieldMedia as media } from '../media/cybershield'
import type { ProjectShowcase } from '../types'

const overview = {
  ...media.overview,
  alt: 'CyberShield executive overview with response time, incidents, compliance and risk cards above trend charts',
  caption: 'Executive overview',
}
const incident = {
  ...media.incident,
  alt: 'Incident detail for a ransomware alert with a network map, timeline and response playbook',
  caption: 'Incident detail',
}
const vulnerabilities = {
  ...media.vulnerabilities,
  alt: 'Vulnerability management table sorted by severity with status tags',
  caption: 'Vulnerability management',
}
const loading = {
  ...media.loading,
  alt: 'Executive overview while loading, with grey skeleton placeholders',
  caption: 'Loading',
}
const error = {
  ...media.error,
  alt: 'Error state reading Unable to load dashboard, with Retry and Contact support buttons',
  caption: 'Error',
}
const partialData = {
  ...media.partialData,
  alt: 'Executive overview where one chart shows No data available while the rest load normally',
  caption: 'Partial data',
}
const empty = {
  ...media.empty,
  alt: 'Empty state reading No security data available, with a getting started checklist',
  caption: 'Empty',
}
const laptop = {
  ...media.mockupLaptop,
  alt: 'CyberShield executive overview dashboard shown on a laptop',
  caption: 'Executive overview on a laptop',
  device: true,
}

export const cybershieldShowcase: ProjectShowcase = {
  slug: 'cybershield',
  copy: {
    summary: 'CyberShield, a security operations dashboard for tracking incidents, threats and vulnerabilities.',
    description:
      'CyberShield gives a security team one place to watch the organisation’s risk. The executive overview leads with response time, active critical incidents, compliance score and vulnerability risk, then breaks them down into trends, severity charts and the riskiest assets. From there, an analyst can open a single incident, with its network map, timeline, indicators of compromise and response playbook, or work through every vulnerability by severity.',
    objectives:
      'Turn a high volume of security data into a clear picture of risk that executives and analysts can both act on.',
    audience: 'Security leaders and security operations analysts.',
    role: 'UI/UX design',
    deliverables: ['Executive overview', 'Incident detail', 'Vulnerability management', 'Loading, error, partial and empty states'],
  },
  preview: laptop,
  cover: incident,
  stage: {
    type: 'device',
    device: 'laptop',
    ratio: media.overview.width / media.overview.height,
    motion: 'scan',
    screens: [
      { image: overview, label: 'Executive overview', fill: '#060a19' },
      { image: incident, label: 'Incident detail', fill: '#060a19' },
      { image: vulnerabilities, label: 'Vulnerability management', fill: '#0c1428' },
      { image: loading, label: 'Loading', fill: '#060a19' },
      { image: error, label: 'Error', fill: '#060a19' },
      { image: partialData, label: 'Partial data', fill: '#060a19' },
      { image: empty, label: 'Empty', fill: '#060a19' },
    ],
  },
  gallery: [laptop, overview, incident, vulnerabilities, loading, error, partialData, empty],
  features: [
    { title: 'Executive overview', detail: 'Four headline metrics and their trends' },
    { title: 'Incident investigation', detail: 'Network map, timeline and playbook' },
    { title: 'Vulnerability management', detail: 'Filter and sort by severity' },
    { title: 'Reports', detail: 'Export for the date range in view' },
    { title: 'Every state designed', detail: 'Loading, error, partial and empty' },
  ],
  blocks: [
    {
      type: 'annotated',
      heading: {
        label: 'Executive overview',
        title: ['Risk at', 'a glance.'],
        intro: 'The first screen answers one question: how exposed are we right now?',
      },
      image: overview,
      notes: [
        { x: 38.5, y: 19.5, title: 'Mean time to resolve', detail: 'Against a 15-minute target, with the weekly change.' },
        { x: 57.5, y: 19.5, title: 'Active critical incidents', detail: 'The number that needs attention first.' },
        { x: 76.5, y: 19.5, title: 'Compliance score', detail: 'With the date of the next audit.' },
        { x: 95.5, y: 19.5, title: 'Vulnerability risk', detail: 'A single score for the open findings.' },
        { x: 75.5, y: 37.5, title: 'Severity distribution', detail: 'Open vulnerabilities by severity.' },
        { x: 90, y: 38, title: 'Top risky assets', detail: 'The servers and devices to patch first.' },
      ],
    },
    {
      type: 'deck',
      heading: {
        label: 'Depth',
        title: ['From the overview', 'to the incident.'],
        intro: 'Three levels of detail: the big picture, a single incident and the full vulnerability list.',
      },
      screens: [overview, incident, vulnerabilities],
    },
    {
      type: 'sitemap',
      heading: {
        label: 'Information architecture',
        title: ['One sidebar,', 'every tool.'],
        intro: 'The navigation, as it appears in the product.',
      },
      root: 'CyberShield',
      branches: [
        { label: 'Executive Overview' },
        { label: 'Incidents', children: ['Incident detail'] },
        { label: 'Threat Intelligence' },
        { label: 'Vulnerabilities' },
        { label: 'Reports' },
        { label: 'Assets' },
        { label: 'Users' },
        { label: 'Settings' },
      ],
    },
    {
      type: 'states',
      heading: {
        label: 'States',
        title: ['Designed for', 'bad days too.'],
        intro: 'A security tool has to stay calm when the data does not arrive, so every state was designed.',
      },
      states: [
        { label: 'Loading', detail: 'Skeletons keep the layout steady while data arrives.', image: loading },
        { label: 'Error', detail: 'A clear message with Retry and Contact support.', image: error },
        { label: 'Partial data', detail: 'One missing source never blanks the whole page.', image: partialData },
        { label: 'Empty', detail: 'A getting-started checklist for a new workspace.', image: empty },
      ],
    },
    {
      type: 'audience',
      heading: {
        label: 'Who it’s for',
        title: ['Two people,', 'two questions.'],
        intro: 'The screens are signed in as a CISO and a SecOps analyst, and the layout serves each of them.',
      },
      groups: [
        { title: 'Chief information security officer', need: 'Are we safe, are we compliant, and is it getting better?' },
        { title: 'Security operations analyst', need: 'What happened, what is affected, and what do I do next?' },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Deep navy,', 'electric blue.'],
        intro: 'Sampled from the screens: a dark, low-glare base for long shifts, with blue for action.',
      },
      swatches: [
        { hex: '#060B1A', name: 'Abyss', role: 'Background' },
        { hex: '#131A2A', name: 'Navy', role: 'Cards' },
        { hex: '#191F38', name: 'Slate', role: 'Sidebar and panels' },
        { hex: '#1030B0', name: 'Shield blue', role: 'Active navigation and buttons' },
        { hex: '#6080F0', name: 'Signal', role: 'Charts and highlights' },
      ],
    },
  ],
}
