import { createBrowserRouter } from 'react-router'
import { RootLayout } from '../layouts/RootLayout/RootLayout'
import { AboutPage } from '../pages/About/About'
import { ContactPage } from '../pages/Contact/Contact'
import { HomePage } from '../pages/Home/Home'
import { NotFoundPage } from '../pages/NotFound/NotFound'
import { RouteError } from '../pages/NotFound/RouteError'
import { ProjectDetailsPage } from '../pages/ProjectDetails/ProjectDetailsPage'
import { ServicesPage } from '../pages/Services/Services'
import { WorkPage } from '../pages/Work/Work'

/**
 * Application route tree (React Router data mode).
 *
 * Every page is a child of the root layout (which owns the preloader, so it
 * only plays on the first load, not on in-app navigation).
 *
 * Not found: `/404` shows the 404 page directly, and so does any address no
 * route matches (`*`); a project slug that Supabase confirms doesn't exist
 * shows it from the project page itself. Errors are caught by `RouteError`
 * instead of the router's default screen: inside the layout (so the header
 * and cursor stay) for a page, and at the top for the layout itself.
 */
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
          { path: 'about', Component: AboutPage },
          { path: 'services', Component: ServicesPage },
          { path: 'contact', Component: ContactPage },
          { path: '404', Component: NotFoundPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
