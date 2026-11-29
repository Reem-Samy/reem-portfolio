import { useCallback, useState } from 'react'
import { Outlet } from 'react-router'
import { Preloader } from '../../components/Preloader/Preloader'

/**
 * Top-level layout shared by every page.
 *
 * Shows the site preloader on first load, then the active page route. Page
 * content stays `inert` (not focusable or announced) until the preloader is
 * gone. Shared chrome (navigation, footer, page transitions) will be added
 * here once provided in the Figma design.
 */
export function RootLayout() {
  const [isPreloading, setIsPreloading] = useState(true)
  const handlePreloadComplete = useCallback(() => setIsPreloading(false), [])

  return (
    <>
      {isPreloading && <Preloader onComplete={handlePreloadComplete} />}
      <div inert={isPreloading}>
        <Outlet />
      </div>
    </>
  )
}
