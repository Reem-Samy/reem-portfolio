import { useOutletContext } from 'react-router'

export interface RootOutletContext {
  isRevealed: boolean
}

export const useRootOutletContext = () => useOutletContext<RootOutletContext>()
