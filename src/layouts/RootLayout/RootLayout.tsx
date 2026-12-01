import { useCallback, useState } from 'react'
import { Outlet } from 'react-router'
import { Preloader } from '../../components/Preloader/Preloader'
import { useSmoothScroll } from '../../hooks/useSmoothScroll'
import type { RootOutletContext } from './rootOutletContext'

type LoadPhase = 'loading' | 'revealing' | 'ready'

/**
 * Top-level layout shared by every page.
 *
 * Shows the site preloader on first load, then the active page route. Pages
 * learn through the outlet context when the preloader starts lifting, so
 * their entrance can play underneath it. Page content stays `inert` (not
 * focusable or announced) until the preloader is gone. Smooth scrolling is
 * shared by every page and starts once the preloader has finished.
 */
export function RootLayout() {
  const [phase, setPhase] = useState<LoadPhase>('loading')
  const handleExitStart = useCallback(() => setPhase('revealing'), [])
  const handleComplete = useCallback(() => setPhase('ready'), [])
  const context: RootOutletContext = { isRevealed: phase !== 'loading' }
  useSmoothScroll(phase === 'ready')

  return (
    <>
      {phase !== 'ready' && <Preloader onExitStart={handleExitStart} onComplete={handleComplete} />}
      <div inert={phase !== 'ready'}>
        <Outlet context={context} />
      </div>
    </>
  )
}
