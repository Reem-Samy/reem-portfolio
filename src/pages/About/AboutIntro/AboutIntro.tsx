import { gsap } from "gsap";
import { useLayoutEffect, useRef } from "react";
import { Button } from "../../../components/Button/Button";
import { SectionLabel } from "../../../components/SectionLabel/SectionLabel";
import { ROUTES } from "../../../config/navigation";
import { useRootOutletContext } from "../../../layouts/RootLayout/rootOutletContext";
import shared from "../shared/Heading.module.css";
import { RevealHeading } from "../shared/RevealHeading";
import { useResumeUrl } from "../shared/useResumeUrl";
import styles from "./AboutIntro.module.css";

/**
 * About intro (reference: aerukart.com/about — a label and a very large
 * heading on the left, a short introduction and the CV button on the right).
 * Plays once as the page appears (after the preloader on a first visit):
 * label → heading lines → text → buttons. Reduced motion: shown in place.
 */
export function AboutIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const { isRevealed } = useRootOutletContext();
  const resumeUrl = useResumeUrl();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lines = gsap.utils.toArray<HTMLElement>(
        '[data-intro="line"]',
        section,
      );
      const fades = gsap.utils.toArray<HTMLElement>(
        '[data-intro="fade"]',
        section,
      );
      gsap.set(lines, { yPercent: 105 });
      gsap.set(fades, { autoAlpha: 0, y: 24 });
      if (!isRevealed) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" }, delay: 0.15 })
        .to(lines, { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0)
        .to(fades, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.45);
    });
    return () => mm.revert();
  }, [isRevealed]);

  return (
    <section
      ref={sectionRef}
      className={`${shared.section} ${styles.intro}`}
      aria-labelledby="about-title"
    >
      <div className={`${shared.inner} ${styles.grid}`}>
        <div className={styles.lead}>
          <div data-intro="fade">
            <SectionLabel>Hi, I’m Reem</SectionLabel>
          </div>
          <RevealHeading
            id="about-title"
            level="h1"
            reveal="intro"
            lines={["I design", "experiences", "with purpose."]}
            accent={[2]}
          />
        </div>

        <div className={styles.aside}>
          <p className={shared.body} data-intro="fade">
            I’m Reem Mohamed Samy, a UI/UX Designer, Frontend Developer, and a
            Digital Arts &amp; Design student. I create digital experiences that
            blend creativity, functionality, and emotion.
          </p>
          <div className={styles.actions} data-intro="fade">
            {resumeUrl ? (
              <Button href={resumeUrl} download>
                Download resume
              </Button>
            ) : (
              <Button download title="Resume coming soon">
                Download resume
              </Button>
            )}
            <Button to={ROUTES.projects} variant="outline">
              Explore my work
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
