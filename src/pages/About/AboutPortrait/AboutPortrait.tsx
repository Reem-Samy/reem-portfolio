import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import portraitUrl from "../../../assets/images/brand/portrait-black.webp";
import shared from "../shared/Heading.module.css";
import styles from "./AboutPortrait.module.css";

gsap.registerPlugin(ScrollTrigger);

/** The block mask over the portrait: 6 × 4 tiles (reference: aerukart.com uses 24 blocks). */
const COLUMNS = 6;
const ROWS = 4;
const BLOCKS = Array.from({ length: COLUMNS * ROWS }, (_, index) => index);

/**
 * About portrait (reference: aerukart.com/about): a wide frame with Reem's
 * portrait, uncovered by a grid of 24 blocks that fold away from the centre
 * outwards as it scrolls into view, while the image settles from a slight
 * zoom. A caption sits underneath: name on the left, role on the right.
 * Scrubbed and reversible; reduced motion shows the portrait directly.
 */
export function AboutPortrait() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const frame = section.querySelector<HTMLElement>('[data-portrait="frame"]');
    const image = section.querySelector<HTMLElement>('[data-portrait="image"]');
    const blocks = gsap.utils.toArray<HTMLElement>(
      '[data-portrait="block"]',
      section,
    );
    if (!frame || !image) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: frame,
            start: "top 88%",
            end: "clamp(center 55%)",
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(
          blocks,
          { scaleY: 1 },
          {
            scaleY: 0,
            ease: "power2.inOut",
            duration: 0.6,
            stagger: { each: 0.03, grid: [ROWS, COLUMNS], from: "center" },
          },
          0,
        )
        .fromTo(
          image,
          { scale: 1.18 },
          { scale: 1, ease: "none", duration: 1.3 },
          0,
        );
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className={styles.portrait} aria-label="Portrait">
      <div className={shared.inner}>
        <figure className={styles.figure}>
          <div className={styles.frame} data-portrait="frame">
            <div className={styles.glow} aria-hidden="true" />
            <img
              className={styles.image}
              data-portrait="image"
              src={portraitUrl}
              alt="Portrait of Reem Mohamed Samy"
              width={1217}
              height={1168}
              decoding="async"
            />
            <div className={styles.blocks} aria-hidden="true">
              {BLOCKS.map((block) => (
                <span
                  key={block}
                  className={styles.block}
                  data-portrait="block"
                />
              ))}
            </div>
          </div>
          <figcaption className={styles.caption} data-reveal="fade">
            <span>Reem Mohamed Samy</span>
            <span>UI/UX Designer &amp; Frontend Developer</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
