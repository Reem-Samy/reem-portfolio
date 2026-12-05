import { SectionLabel } from "../../../components/SectionLabel/SectionLabel";
import shared from "../shared/Heading.module.css";
import { RevealHeading } from "../shared/RevealHeading";
import styles from "./AboutSkills.module.css";
import { SKILLS } from "./skills";

/**
 * My Skills, as an editorial index: the heading and introduction, then the
 * eight areas in a ruled grid — number, title and what each one covers.
 * Revealed by the page's scroll reveals (see About).
 */
export function AboutSkills() {
  return (
    <section
      id="skills"
      className={shared.section}
      aria-labelledby="about-skills-title"
    >
      <div className={shared.inner}>
        <header className={styles.header}>
          <div className={styles.lead}>
            <div data-reveal="fade">
              <SectionLabel>My skills</SectionLabel>
            </div>
            <RevealHeading
              id="about-skills-title"
              size="md"
              lines={["Tools & skills", "I work with."]}
              accent={[1]}
            />
          </div>
          <p className={`${shared.body} ${styles.text}`} data-reveal="fade">
            I combine design, development, and creative tools to bring ideas to
            life. By exploring different techniques and technologies, I turn
            ideas into visually engaging, user-friendly digital experiences that
            balance creativity and functionality, from the initial concept to
            the final product.
          </p>
        </header>

        <ol className={styles.grid}>
          {SKILLS.map((skill) => (
            <li key={skill.number} className={styles.skill}>
              <span
                className={styles.rule}
                data-reveal="rule"
                aria-hidden="true"
              />
              <div className={styles.skillBody} data-reveal="fade">
                <span className={styles.number}>{skill.number}</span>
                <h3 className={styles.title}>{skill.title}</h3>
                <ul className={styles.items}>
                  {skill.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
