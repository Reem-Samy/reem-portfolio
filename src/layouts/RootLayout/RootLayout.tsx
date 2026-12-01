import { useCallback, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Preloader } from '../../components/Preloader/Preloader'
import { SiteHeader } from '../../components/SiteHeader/SiteHeader'
import { ROUTES } from '../../config/navigation'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'
import type { RootOutletContext } from './rootOutletContext'

type LoadPhase = 'loading' | 'revealing' | 'ready'

/**
 * Top-level layout shared by every page.
 *
 * Shows the site preloader on first load, then the active page route, under
 * one fixed site header (logo, navigation, LET'S TALK). Pages learn through
 * the outlet context when the preloader starts lifting, so their entrance can
 * play underneath it. Page content stays `inert` (not focusable or announced)
 * until the preloader is gone. Smooth scrolling is shared by every page and
 * starts once the preloader has finished.
 */
export function RootLayout() {
  const [phase, setPhase] = useState<LoadPhase>('loading')
  const [homeHeaderVisible, setHomeHeaderVisible] = useState(false)
  const { pathname } = useLocation()
  const handleExitStart = useCallback(() => setPhase('revealing'), [])
  const handleComplete = useCallback(() => setPhase('ready'), [])
  const context: RootOutletContext = { isRevealed: phase !== 'loading', setHomeHeaderVisible }
  const headerVisible = pathname === ROUTES.home ? homeHeaderVisible : true
  useSmoothScroll(phase === 'ready')

  return (
    <>
      {phase !== 'ready' && <Preloader onExitStart={handleExitStart} onComplete={handleComplete} />}
      <div inert={phase !== 'ready'}>
        <SiteHeader visible={headerVisible} />
        <Outlet context={context} />
      </div>
      {/* New pages start at the top; back/forward restores the previous position. */}
      <ScrollRestoration />
    </>
  )
}
