import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { HomeIntro } from './HomeIntro/HomeIntro'

/**
 * Home page. Sections are added one by one as their designs arrive; the
 * intro (interactive ID badge and the four roles) is the first.
 */
export function HomePage() {
  const { isRevealed } = useRootOutletContext()

  return (
    <main>
      <HomeIntro revealed={isRevealed} />
    </main>
  )
}
