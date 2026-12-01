import { useOutletContext } from 'react-router'

/** Values the root layout shares with every page. */
export interface RootOutletContext {
  /** True once the preloader has started revealing the page (pages start their entrance then). */
  isRevealed: boolean
  /**
   * Home only: shows or hides the fixed site header. Home keeps it hidden over
   * the showcase and intro (which have their own logo and button) and shows it
   * from Selected Work onwards. Other pages always show it.
   */
  setHomeHeaderVisible: (visible: boolean) => void
}

export const useRootOutletContext = () => useOutletContext<RootOutletContext>()
