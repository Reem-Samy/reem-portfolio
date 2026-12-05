import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  lazy,
  Suspense,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { ROUTES } from "../../config/navigation";
import { Button } from "../Button/Button";
import { SectionLabel } from "../SectionLabel/SectionLabel";
import styles from "./ContactCta.module.css";

gsap.registerPlugin(ScrollTrigger);

// WebGL background, loaded only when the section is rendered.
const HoloMosaic = lazy(() => import("../HoloMosaic/HoloMosaic"));

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const getReduce = () => window.matchMedia(REDUCE_QUERY).matches;

/** WebGL2 support (the Holo Mosaic shader needs it); without it the section keeps its plain gradient. */
const supportsWebGL2 = (() => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
})();

/**
 * Closing call to action (reference: weflash.studio footer CTA), shared by
 * Home and About: "HAVE AN IDEA?", the oversized LET'S CREATE / SOMETHING /
 * TOGETHER. heading, one line of text and LET'S TALK, centred over the React
 * Bits Holo Mosaic background in the site palette.
 *
 * The site footer is uncovered beneath this section as it scrolls away
 * (see SiteFooter). The copy rises in line by line, scrubbed by the scroll and
 * reversible. The mosaic pauses itself off screen and stays still with
 * reduced motion; clicks and the pointer pass straight through to the content.
 */
export function ContactCta() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useSyncExternalStore(subscribeReduce, getReduce);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = (name: string) =>
        gsap.utils.toArray<HTMLElement>(`[data-cta="${name}"]`, section);
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "clamp(top 25%)",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      timeline.fromTo(
        q("label"),
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.6 },
        0,
      );
      q("line").forEach((line, index) => {
        timeline.fromTo(
          line,
          { yPercent: 105 },
          { yPercent: 0, duration: 0.9 },
          0.2 + index * 0.22,
        );
      });
      timeline
        .fromTo(
          q("text"),
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.6 },
          1.0,
        )
        .fromTo(
          q("button"),
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.6 },
          1.2,
        );
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.cta}
      aria-labelledby="contact-cta-title"
    >
      <div className={styles.background} aria-hidden="true">
        {supportsWebGL2 && (
          <Suspense fallback={null}>
            <HoloMosaic
              className={styles.mosaic}
              color="#14171d"
              metalColor="#c9ced9"
              spectrum="warm"
              tileSize={1}
              gap={0.08}
              roundness={0.15}
              bevel={0.35}
              scatter={0.3}
              tilt={0.35}
              swirl={1}
              ripple={0.6}
              bands={1.3}
              softness={0.5}
              intensity={0.95}
              saturation={0.14}
              glitter={0.7}
              sheen={0.8}
              grain={0.08}
              speed={0.5}
              mouseRadius={0.25}
              paused={reduceMotion}
            />
          </Suspense>
        )}
        {/* Darkens the centre so the type stays readable over the mosaic. */}
        <div className={styles.scrim} />
      </div>

      <div className={styles.content}>
        <div data-cta="label">
          <SectionLabel className={styles.label}>Have an idea?</SectionLabel>
        </div>
        <h2 id="contact-cta-title" className={styles.heading}>
          <span className={styles.mask}>
            <span className={styles.line} data-cta="line">
              Let’s create
            </span>
          </span>{" "}
          <span className={styles.mask}>
            <span className={styles.line} data-cta="line">
              something
            </span>
          </span>{" "}
          <span className={styles.mask}>
            <span className={`${styles.line} text-accent`} data-cta="line">
              together.
            </span>
          </span>
        </h2>
        <p className={styles.text} data-cta="text">
          Have a project in mind? Let’s turn it into something memorable.
        </p>
        <div data-cta="button">
          <Button to={ROUTES.contact} className={styles.button}>
            Let’s talk
          </Button>
        </div>
      </div>
    </section>
  );
}
