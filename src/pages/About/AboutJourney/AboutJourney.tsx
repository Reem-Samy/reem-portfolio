import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";
import { SectionLabel } from "../../../components/SectionLabel/SectionLabel";
import shared from "../shared/Heading.module.css";
import { RevealHeading } from "../shared/RevealHeading";
import styles from "./AboutJourney.module.css";
import { JOURNEY } from "./journey";

gsap.registerPlugin(ScrollTrigger);

/**
 * Education & Experience (reference: aerukart.com/about "Along the way").
 * A sticky column on the left holds the heading and a large marker for the
 * current step ("2022", "2023", "Now"). On the right, a vertical rail fills
 * with the scroll and each step's dot lights up as it passes the middle of
 * the screen. Natural scrolling — nothing is pinned. Reduced motion: the
 * rail is full and every step is shown.
 */
export function AboutJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const list = section.querySelector<HTMLElement>('[data-journey="list"]');
    const fill = section.querySelector<HTMLElement>('[data-journey="fill"]');
    const items = gsap.utils.toArray<HTMLElement>(
      '[data-journey="item"]',
      section,
    );
    if (!list || !fill) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: list,
            start: "top 55%",
            end: "bottom 55%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
      items.forEach((item, index) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 55%",
          onEnter: () => setCurrent(index),
          onLeaveBack: () => setCurrent(Math.max(0, index - 1)),
        });
      });
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(fill, { scaleY: 1 });
      setCurrent(JOURNEY.length - 1);
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={shared.section}
      aria-labelledby="about-journey-title"
    >
      <div className={`${shared.inner} ${styles.grid}`}>
        <div className={styles.side}>
          <div className={styles.sticky}>
            <div data-reveal="fade">
              <SectionLabel>Education &amp; Experience</SectionLabel>
            </div>
            <RevealHeading
              id="about-journey-title"
              size="md"
              lines={["My journey", "so far."]}
              accent={[1]}
            />
            <p className={`${shared.body} ${styles.text}`} data-reveal="fade">
              I’m currently a Digital Arts &amp; Design student, continuously
              exploring the world of design, development, and emerging
              technologies. My journey is a mix of academic learning, personal
              projects, and hands-on experience that helps me grow every day.
            </p>
            {/* The current step's marker; each marker slides in from below as its step becomes current. */}
            <p className={styles.marker} aria-hidden="true">
              {JOURNEY.map((step, index) => (
                <span
                  key={step.key}
                  className={styles.markerValue}
                  data-state={
                    index === current
                      ? "current"
                      : index < current
                        ? "past"
                        : "next"
                  }
                >
                  {step.marker}
                </span>
              ))}
            </p>
          </div>
        </div>

        <div className={styles.timeline} data-journey="list">
          <span className={styles.rail} aria-hidden="true">
            <span className={styles.fill} data-journey="fill" />
          </span>
          <ol className={styles.list}>
            {JOURNEY.map((step, index) => (
              <li
                key={step.key}
                className={styles.item}
                data-journey="item"
                data-state={
                  index === current
                    ? "current"
                    : index < current
                      ? "reached"
                      : undefined
                }
              >
                <span className={styles.dot} aria-hidden="true" />
                <p className={styles.period} data-reveal="fade">
                  {step.period}
                </p>
                <h3 className={styles.title} data-reveal="fade">
                  {step.title}
                </h3>
                <p
                  className={`${shared.body} ${styles.itemText}`}
                  data-reveal="fade"
                >
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
