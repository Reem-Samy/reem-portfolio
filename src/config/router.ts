import { createBrowserRouter } from 'react-router'
import { RootLayout } from '../layouts/RootLayout/RootLayout'
import { AboutPage } from '../pages/About/About'
import { CategoriesPage } from '../pages/Categories/Categories'
import { ContactPage } from '../pages/Contact/Contact'
import { ContactSentPage } from '../pages/ContactSent/ContactSent'
import { HomePage } from '../pages/Home/Home'
import { NotFoundPage } from '../pages/NotFound/NotFound'
import { RouteError } from '../pages/NotFound/RouteError'
import { PrivacyPage } from '../pages/Privacy/Privacy'
import { ProjectDetailsPage } from '../pages/ProjectDetails/ProjectDetailsPage'
import { ResumePage } from '../pages/Resume/Resume'
import { ServicesPage } from '../pages/Services/Services'
import { WorkPage } from '../pages/Work/Work'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: RouteError,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          { index: true, Component: HomePage },
          { path: 'projects', Component: WorkPage },
          { path: 'projects/:slug', Component: ProjectDetailsPage },
          {
            path: 'projects/:slug/case-study',
            HydrateFallback: () => null,
            lazy: async () => ({ Component: (await import('../pages/CaseStudy/CaseStudyPage')).CaseStudyPage }),
          },
          { path: 'categories', Component: CategoriesPage },
          {
            path: 'digital-art-gallery',
            HydrateFallback: () => null,
            lazy: async () => ({ Component: (await import('../pages/Gallery/GalleryPage')).GalleryPage }),
          },
          { path: 'about', Component: AboutPage },
          {
            path: 'skills-tools',
            HydrateFallback: () => null,
            lazy: async () => ({ Component: (await import('../pages/SkillsTools/SkillsTools')).SkillsToolsPage }),
          },
          {
            path: 'faq',
            HydrateFallback: () => null,
            lazy: async () => ({ Component: (await import('../pages/Faq/Faq')).FaqPage }),
          },
          {
            path: 'sitemap',
            HydrateFallback: () => null,
            lazy: async () => ({ Component: (await import('../pages/Sitemap/Sitemap')).SitemapPage }),
          },
          { path: 'services', Component: ServicesPage },
          { path: 'contact', Component: ContactPage },
          { path: 'contact/sent', Component: ContactSentPage },
          ...(import.meta.env.DEV
            ? [
                {
                  path: 'contact/sent/preview',
                  HydrateFallback: () => null,
                  lazy: async () => ({
                    Component: (await import('../pages/ContactSent/ContactSentPreview')).ContactSentPreview,
                  }),
                },
              ]
            : []),
          { path: 'resume', Component: ResumePage },
          { path: 'privacy-policy', Component: PrivacyPage },
          { path: '404', Component: NotFoundPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
