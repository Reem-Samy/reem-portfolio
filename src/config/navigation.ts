export const ROUTES = {
  home: '/',
  projects: '/projects',
  categories: '/categories',
  project: (slug: string) => `/projects/${encodeURIComponent(slug)}`,
  caseStudy: (slug: string) => `/projects/${encodeURIComponent(slug)}/case-study`,
  projectsIn: (category: string) => `/projects?category=${encodeURIComponent(category)}`,
  about: '/about',
  services: '/services',
  contact: '/contact',
  contactSent: '/contact/sent',
  resume: '/resume',
  privacy: '/privacy-policy',
  gallery: '/digital-art-gallery',
  skills: '/skills-tools',
  faq: '/faq',
  sitemap: '/sitemap',
  notFound: '/404',
} as const

export const NAV_ITEMS = [
  { label: 'Home', to: ROUTES.home },
  { label: 'Work', to: ROUTES.projects },
  { label: 'About', to: ROUTES.about },
  { label: 'Services', to: ROUTES.services },
  { label: 'Gallery', to: ROUTES.gallery },
  { label: 'Contact', to: ROUTES.contact },
] as const
