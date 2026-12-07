import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button } from '../../components/Button/Button'
import { ROUTES } from '../../config/navigation'
import { PagePlaceholder } from '../PagePlaceholder/PagePlaceholder'
import { NotFoundPage } from './NotFound'
import styles from './RouteError.module.css'

/**
 * The router's error boundary, in place of its default error screen.
 * A "not found" response is the 404 page; anything else (a page that
 * failed to load or render) gets a plain, friendly message with a way to
 * try again or go home — never the error's details.
 */
export function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  return (
    <PagePlaceholder title="Something went wrong">
      <p className={styles.note}>This page couldn’t be shown right now. Please try again in a moment.</p>
      <div className={styles.actions}>
        <Button icon="none" onClick={() => window.location.reload()}>
          Try again
        </Button>
        <Button href={ROUTES.home} variant="outline">
          Back to home
        </Button>
      </div>
    </PagePlaceholder>
  )
}
