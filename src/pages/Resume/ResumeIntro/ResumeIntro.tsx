import { Fragment } from 'react'
import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import type { ResumeData } from '../../../data/resume'
import section from '../shared/Section.module.css'
import styles from './ResumeIntro.module.css'

interface ResumeIntroProps {
  resume: ResumeData
}

export function ResumeIntro({ resume }: ResumeIntroProps) {
  const [first, ...rest] = resume.fullName.split(' ')
  const [lead, ...more] = resume.bio
  const { email, phone, location } = resume.contact
  const facts = [
    location && { label: 'Based in', value: location, href: null },
    email && { label: 'Email', value: email, href: `mailto:${email}` },
    phone && { label: 'Phone', value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
  ].filter((fact): fact is { label: string; value: string; href: string | null } => Boolean(fact))

  return (
    <section className={section.section} aria-labelledby="resume-intro-title">
      <div className={`${section.inner} ${styles.grid}`}>
        <div className={styles.lead}>
          <p className={styles.name} data-reveal="fade">
            {first}
            <BrandAsterisk className={styles.nameStar} />
            {rest.join(' ')}
          </p>
          <h2 id="resume-intro-title" className={styles.title}>
            {resume.title.split(' ').map((word, index) => (
              <Fragment key={index}>
                <span className={styles.mask}>
                  <span className={styles.word} data-reveal="line">
                    {word}
                  </span>
                </span>{' '}
              </Fragment>
            ))}
          </h2>
        </div>

        <div className={styles.copy}>
          {lead && (
            <p className={styles.statement} data-reveal="fade">
              {lead}
            </p>
          )}
          {more.map((paragraph) => (
            <p key={paragraph} className={styles.body} data-reveal="fade">
              {paragraph}
            </p>
          ))}
          {facts.length > 0 && (
            <dl className={styles.facts} data-reveal="fade">
              {facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.href ? <a href={fact.href}>{fact.value}</a> : fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  )
}
