import { createElement } from 'react'
import { createBrowserRouter } from 'react-router'
import { RootLayout } from '../layouts/RootLayout/RootLayout'
import { AboutPage } from '../pages/About/About'
import { HomePage } from '../pages/Home/Home'
import { PagePlaceholder } from '../pages/PagePlaceholder/PagePlaceholder'
import { ProjectDetailsPage } from '../pages/ProjectDetails/ProjectDetailsPage'
import { ServicesPage } from '../pages/Services/Services'
import { WorkPage } from '../pages/Work/Work'

/** A route whose page design hasn't been delivered yet. */
const placeholder = (title: string) => () => createElement(PagePlaceholder, { title })

/**
 * Application route tree (React Router data mode).
 *
 * Every page is a child of the root layout (which owns the preloader, so it
 * only plays on the first load, not on in-app navigation). Pages without a
 * design yet use a placeholder until their Figma frames are delivered.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'projects', Component: WorkPage },
      { path: 'projects/:slug', Component: ProjectDetailsPage },
      { path: 'about', Component: AboutPage },
      { path: 'services', Component: ServicesPage },
      { path: 'contact', Component: placeholder('Contact') },
    ],
  },
])
