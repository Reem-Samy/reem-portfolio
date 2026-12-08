import { Navigate, useLocation } from 'react-router'
import { ROUTES } from '../../config/navigation'
import { isSentDetails } from './sentDetails'
import { SentScene } from './SentScene/SentScene'

export function ContactSentPage() {
  const { state } = useLocation() as { state: unknown }
  if (!isSentDetails(state)) return <Navigate to={ROUTES.contact} replace />
  return <SentScene details={state} />
}
