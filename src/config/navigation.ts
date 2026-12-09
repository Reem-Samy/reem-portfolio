export const ROUTES = {
  home: '/',
  projects: '/projects',
  project: (slug: string) => `/projects/${encodeURIComponent(slug)}`,
  about: '/about',
  services: '/services',
  contact: '/contact',
  contactSent: '/contact/sent',
  resume: '/resume',
  privacy: '/privacy-policy',
  notFound: '/404',
} as const

export const NAV_ITEMS = [
  { label: 'Home', to: ROUTES.home },
  { label: 'Work', to: ROUTES.projects },
  { label: 'About', to: ROUTES.about },
  { label: 'Services', to: ROUTES.services },
  { label: 'Contact', to: ROUTES.contact },
] as const
