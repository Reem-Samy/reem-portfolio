import { SectionLabel } from "../../../components/SectionLabel/SectionLabel";
import shared from "../shared/Heading.module.css";
import { RevealHeading } from "../shared/RevealHeading";
import styles from "./AboutValues.module.css";
import { VALUES } from "./values";

/**
 * My Values: four large editorial rows — number, value and a sentence —
 * separated by drawn hairlines. Revealed by the page's scroll reveals.
 */
export function AboutValues() {
  return (
    <section className={shared.section} aria-labelledby="about-values-title">
      <div className={shared.inner}>
        <header className={styles.header}>
          <div data-reveal="fade">
            <SectionLabel>My values</SectionLabel>
          </div>
          <RevealHeading
            id="about-values-title"
            size="md"
            lines={["What drives me", "forward."]}
            accent={[1]}
          />
        </header>

        <ol className={styles.list}>
          {VALUES.map((value, index) => (
            <li key={value.key} className={styles.value}>
              <span
                className={styles.rule}
                data-reveal="rule"
                aria-hidden="true"
              />
              <div className={styles.row} data-reveal="fade">
                <span className={styles.number}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={styles.title}>{value.title}</h3>
                <p className={`${shared.body} ${styles.text}`}>{value.text}</p>
              </div>
            </li>
          ))}
          <li className={styles.end} aria-hidden="true">
            <span className={styles.rule} data-reveal="rule" />
          </li>
        </ol>
      </div>
    </section>
  );
}
