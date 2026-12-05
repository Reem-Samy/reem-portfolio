import { useOutletContext } from 'react-router'

/** Values the root layout shares with every page. */
export interface RootOutletContext {
  /** True once the preloader has started revealing the page (pages start their entrance then). */
  isRevealed: boolean
}

export const useRootOutletContext = () => useOutletContext<RootOutletContext>()
