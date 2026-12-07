/** Site routes, in one place so links and the router never drift apart. */
export const ROUTES = {
  home: '/',
  projects: '/projects',
  project: (slug: string) => `/projects/${encodeURIComponent(slug)}`,
  about: '/about',
  services: '/services',
  contact: '/contact',
  notFound: '/404',
} as const

/** Main navigation items (Figma "Home S4" navigation bar), in order. */
export const NAV_ITEMS = [
  { label: 'Home', to: ROUTES.home },
  { label: 'Work', to: ROUTES.projects },
  { label: 'About', to: ROUTES.about },
  { label: 'Services', to: ROUTES.services },
  { label: 'Contact', to: ROUTES.contact },
] as const
