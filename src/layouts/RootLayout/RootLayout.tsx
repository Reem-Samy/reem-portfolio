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
      {phase === 'ready' && <ScrollIndicator />}
      <CustomCursor />
      <ScrollRestoration />
    </>
  )
}
