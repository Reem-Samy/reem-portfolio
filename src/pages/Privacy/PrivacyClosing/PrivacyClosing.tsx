import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import { Button } from '../../../components/Button/Button'
import { ROUTES } from '../../../config/navigation'
import styles from './PrivacyClosing.module.css'

interface PrivacyClosingProps {
  email: string
}

export function PrivacyClosing({ email }: PrivacyClosingProps) {
  return (
    <section className={styles.closing} aria-labelledby="privacy-closing-title">
      <div className={`container ${styles.inner}`}>
        <span className={styles.star} data-spin aria-hidden="true">
          <BrandAsterisk />
        </span>
        <div className={styles.copy}>
          <h2 id="privacy-closing-title" className={styles.title}>
            <span className={styles.mask}>
              <span className={styles.line} data-reveal="line">
                Questions about
              </span>
            </span>{' '}
            <span className={styles.mask}>
              <span className={styles.line} data-reveal="line">
                your <span className="text-accent">data?</span>
              </span>
            </span>
          </h2>
          <p className={styles.text} data-reveal="fade">
            Write to me and I will answer personally. Requests to see, correct or delete your information are handled
            by me, not by an automated system.
          </p>
          <div className={styles.actions} data-reveal="fade">
            <Button href={`mailto:${email}?subject=${encodeURIComponent('Privacy request')}`}>Email me</Button>
            <Button to={ROUTES.contact} variant="outline">
              Use the contact form
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
