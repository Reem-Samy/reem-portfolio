import type { ReactNode } from 'react'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import type { Service } from '../../../services/services'
import { ServicesHeading } from '../shared/ServicesHeading'
import typeStyles from '../shared/Type.module.css'
import styles from './ServicesList.module.css'

const toRoman = (value: number) => {
  const numerals: [number, string][] = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ]
  let rest = value
  let result = ''
  for (const [amount, numeral] of numerals) {
    while (rest >= amount) {
      result += numeral
      rest -= amount
    }
  }
  return result
}

interface ServicesListProps {
  services: Service[]
  status?: ReactNode
}

export function ServicesList({ services, status }: ServicesListProps) {
  return (
    <section className={typeStyles.section} aria-labelledby="services-offer-title">
      <div className="container">
        <header className={typeStyles.head}>
          <div className={typeStyles.titles}>
            <div data-reveal="fade">
              <SectionLabel>My services</SectionLabel>
            </div>
            <ServicesHeading id="services-offer-title" lines={['What', 'I offer.']} accent={[1]} />
          </div>
          <p className={typeStyles.body} data-reveal="fade">
            From user-centered interfaces to creative branding, web development, and 3D design, I offer a range of
            digital services that combine creativity and functionality to bring ideas to life.
          </p>
        </header>
      </div>

      {status ?? (
        <ul className={styles.list}>
          {services.map((service, index) => (
            <li key={service.id} className={styles.row}>
              <span className={styles.band} aria-hidden="true" />
              <div className={`container ${styles.inner}`}>
                <span className={styles.marker} aria-hidden="true">
                  [{toRoman(index + 1)}]
                </span>
                {service.description && (
                  <p className={styles.description} data-reveal="fade">
                    {service.description}
                  </p>
                )}
                <h3 className={styles.title}>
                  <span className={styles.mask}>
                    <span className={styles.titleLine} data-reveal="line">
                      {service.title}
                    </span>
                  </span>
                </h3>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
