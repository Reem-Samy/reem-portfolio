import { useCallback, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { CustomCursor } from '../../components/CustomCursor/CustomCursor'
import { Preloader } from '../../components/Preloader/Preloader'
import { ScrollIndicator } from '../../components/ScrollIndicator/ScrollIndicator'
import { SiteFooter } from '../../components/SiteFooter/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader/SiteHeader'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'
import type { RootOutletContext } from './rootOutletContext'

type LoadPhase = 'loading' | 'revealing' | 'ready'

/**
 * Top-level layout shared by every page.
 *
 * Shows the site preloader on first load, then the active page route, under
 * one fixed site header (logo, navigation, LET'S TALK) and above the shared
 * site footer, with the custom cursor and scroll indicator. Pages learn through
 * the outlet context when the preloader starts lifting, so their entrance can
 * play underneath it. Page content stays `inert` (not focusable or announced)
 * until the preloader is gone. Smooth scrolling is shared by every page and
 * starts once the preloader has finished.
 */
export function RootLayout() {
  const [phase, setPhase] = useState<LoadPhase>('loading')
  const handleExitStart = useCallback(() => setPhase('revealing'), [])
  const handleComplete = useCallback(() => setPhase('ready'), [])
  const isRevealed = phase !== 'loading'
  const context: RootOutletContext = { isRevealed }
  useSmoothScroll(phase === 'ready')

  return (
    <>
      {phase !== 'ready' && <Preloader onExitStart={handleExitStart} onComplete={handleComplete} />}
      <div inert={phase !== 'ready'}>
        <SiteHeader revealed={isRevealed} />
        <Outlet context={context} />
        <SiteFooter />
      </div>
      {/* The page's scrollbar (the native one is hidden), shown once the preloader is gone. */}
      {phase === 'ready' && <ScrollIndicator />}
      <CustomCursor />
      {/* New pages start at the top; back/forward restores the previous position. */}
      <ScrollRestoration />
    </>
  )
}
