// Application entry point: loads global styles and mounts the router.
// Global styles are imported first so component CSS Modules (loaded with the
// router's pages) come later in the cascade and can refine them.
import './styles/tokens.css'
import './styles/global.css'
import './styles/typography.css'
import './styles/utilities.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from './config/router'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element "#root" was not found in index.html.')
}

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
