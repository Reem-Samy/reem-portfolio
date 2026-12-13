import { Link } from 'react-router'
import { Button } from '../../../components/Button/Button'
import { SectionLabel } from '../../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../../config/navigation'
import type { ProjectDetail } from '../../../services/projectDetails'
import type { ProjectListing } from '../../../services/projects'
import { padIndex } from '../../ProjectDetails/projectFormat'
import styles from './CaseFinale.module.css'

interface CaseFinaleProps {
  project: ProjectDetail
  studies: ProjectListing[]
}

const RELATED_LIMIT = 3

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="square" />
    </svg>
  )
}

export function CaseFinale({ project, studies }: CaseFinaleProps) {
  const index = studies.findIndex((item) => item.slug === project.slug)
  const next = studies.length > 1 && index >= 0 ? studies[(index + 1) % studies.length] : null
  const others = studies.filter((item) => item.slug !== project.slug && item.slug !== next?.slug)
  const sameCategory = others.filter((item) => item.category?.slug && item.category.slug === project.category?.slug)
  const related = [...sameCategory, ...others.filter((item) => !sameCategory.includes(item))].slice(0, RELATED_LIMIT)
  const nextCover = next ? (next.coverUrl ?? next.previewUrl) : null

  return (
    <section id="case-finale" className={styles.finale} aria-labelledby="case-finale-title">
      <div className="container">
        <div className={styles.actions} data-reveal="fade">
          <Button to={ROUTES.project(project.slug)} cursor="Open">
            Back to project details
          </Button>
          <Button to={ROUTES.projects} variant="outline">
            All projects
          </Button>
        </div>

        {next && (
          <Link to={ROUTES.caseStudy(next.slug)} className={styles.next} data-cursor="Next">
            <span className={styles.nextLabel} data-reveal="fade">
              <SectionLabel>Next case study</SectionLabel>
              <span className={styles.nextIndex}>{padIndex(((index + 1) % studies.length) + 1)}</span>
            </span>
            <span id="case-finale-title" className={styles.nextTitle}>
              <span className={styles.mask}>
                <span className={styles.nextLine} data-reveal="line">
                  {next.title}
                </span>
              </span>
              <span className={styles.nextArrow} aria-hidden="true">
                <ArrowIcon />
              </span>
            </span>
            {nextCover && (
              <span className={styles.nextCover} aria-hidden="true">
                <img src={nextCover} alt="" loading="lazy" decoding="async" draggable={false} />
              </span>
            )}
            {next.category && <span className={styles.nextMeta}>{next.category.name}</span>}
          </Link>
        )}

        {related.length > 0 && (
          <div className={styles.related}>
            <h3 className={styles.relatedTitle} data-reveal="fade">
              More case studies
            </h3>
            <ul className={styles.cards}>
              {related.map((item) => {
                const cover = item.coverUrl ?? item.previewUrl
                return (
                  <li key={item.slug} data-reveal="fade">
                    <Link to={ROUTES.caseStudy(item.slug)} className={styles.card} data-cursor="Read">
                      <span className={styles.cardMedia}>
                        {cover && <img src={cover} alt="" loading="lazy" decoding="async" draggable={false} />}
                      </span>
                      <span className={styles.cardBody}>
                        <span className={styles.cardMeta}>{item.category?.name ?? 'Case study'}</span>
                        <span className={styles.cardTitle}>{item.title}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <nav className={styles.index} aria-label="All case studies" data-reveal="fade">
          <span className={styles.indexLabel}>Every case study</span>
          <ul className={styles.indexList}>
            {studies.map((item, position) => (
              <li key={item.slug}>
                <Link
                  to={ROUTES.caseStudy(item.slug)}
                  className={styles.indexLink}
                  aria-current={item.slug === project.slug ? 'page' : undefined}
                >
                  <span className={styles.indexNumber}>{padIndex(position + 1)}</span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
