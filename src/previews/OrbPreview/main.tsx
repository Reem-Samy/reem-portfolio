// Entry for the standalone glass orb preview (previews/orb/index.html).
// Development-only: it isn't part of the site's router or production build.
import '../../styles/tokens.css'
import '../../styles/global.css'
import '../../styles/typography.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { OrbPreview } from './OrbPreview'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element "#root" was not found.')
}

createRoot(rootElement).render(
  <StrictMode>
    <OrbPreview />
  </StrictMode>,
)
