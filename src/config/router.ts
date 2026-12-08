import { createBrowserRouter } from 'react-router'
import { RootLayout } from '../layouts/RootLayout/RootLayout'
import { AboutPage } from '../pages/About/About'
import { ContactPage } from '../pages/Contact/Contact'
import { HomePage } from '../pages/Home/Home'
import { NotFoundPage } from '../pages/NotFound/NotFound'
import { RouteError } from '../pages/NotFound/RouteError'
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
          { path: 'about', Component: AboutPage },
          { path: 'services', Component: ServicesPage },
          { path: 'contact', Component: ContactPage },
          { path: 'resume', Component: ResumePage },
          { path: '404', Component: NotFoundPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
