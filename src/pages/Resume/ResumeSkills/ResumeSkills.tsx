import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import { SectionHead } from '../shared/SectionHead'
import section from '../shared/Section.module.css'
import styles from './ResumeSkills.module.css'

interface ResumeSkillsProps {
  skills: string[]
}

export function ResumeSkills({ skills }: ResumeSkillsProps) {
  return (
    <section className={section.section} aria-labelledby="resume-skills-title">
      <div className={section.inner}>
        <SectionHead id="resume-skills-title" title="Skills" subtitle="What I bring to a project" />
        <ol className={styles.list}>
          {skills.map((skill, index) => (
            <li key={skill} className={styles.row}>
              <span className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className={styles.mask}>
                <span className={styles.name} data-reveal="line">
                  {skill}
                </span>
              </span>
              <BrandAsterisk className={styles.star} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
