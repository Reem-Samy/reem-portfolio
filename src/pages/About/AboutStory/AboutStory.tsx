import { Button } from "../../../components/Button/Button";
import { SectionLabel } from "../../../components/SectionLabel/SectionLabel";
import shared from "../shared/Heading.module.css";
import { RevealHeading } from "../shared/RevealHeading";
import { useResumeUrl } from "../shared/useResumeUrl";
import styles from "./AboutStory.module.css";

/**
 * My Story (reference: aerukart.com/about — label, a two-line heading with the
 * second line set apart, the story in two paragraphs and a button). Revealed
 * by the page's scroll reveals (see About).
 */
export function AboutStory() {
  const resumeUrl = useResumeUrl();

  return (
    <section className={shared.section} aria-labelledby="about-story-title">
      <div className={`${shared.inner} ${styles.grid}`}>
        <div className={styles.lead}>
          <div data-reveal="fade">
            <SectionLabel>My story</SectionLabel>
          </div>
          <RevealHeading
            id="about-story-title"
            size="md"
            lines={["A creative mind", "with a bigger", "vision."]}
            accent={[1, 2]}
          />
        </div>

        <div className={styles.copy}>
          <p className={`${shared.body} ${styles.first}`} data-reveal="fade">
            I’ve always been passionate about the intersection of creativity and
            technology. I love exploring new styles, tools, and ideas to turn
            concepts into meaningful digital experiences.
          </p>
          <p className={shared.body} data-reveal="fade">
            Through my work, I aim to create visually appealing, user-friendly
            interfaces that not only look great but also solve real problems and
            make a positive impact. I’m constantly learning, experimenting, and
            challenging myself to grow as both a designer and developer.
          </p>
          <div data-reveal="fade">
            {resumeUrl ? (
              <Button href={resumeUrl} download variant="outline">
                Download resume
              </Button>
            ) : (
              <Button download variant="outline" title="Resume coming soon">
                Download resume
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
