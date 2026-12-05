import { useRef } from "react";
import { ContactCta } from "../../components/ContactCta/ContactCta";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import styles from "./About.module.css";
import { AboutIntro } from "./AboutIntro/AboutIntro";
import { AboutJourney } from "./AboutJourney/AboutJourney";
import { AboutPortrait } from "./AboutPortrait/AboutPortrait";
import { AboutSkills } from "./AboutSkills/AboutSkills";
import { AboutStory } from "./AboutStory/AboutStory";
import { AboutValues } from "./AboutValues/AboutValues";

/**
 * About page (structure and motion reference: aerukart.com/about), with
 * Reem's own content:
 * 1. Intro — label, "I DESIGN EXPERIENCES WITH PURPOSE.", introduction, resume.
 * 2. Portrait — uncovered by a block mask, with a name / role caption.
 * 3. My Story — heading, story and resume.
 * 4. Education & Experience — sticky marker and a scroll-filled rail.
 * 5. My Skills — the eight skill areas as an editorial index.
 * 6. My Values — four ruled rows.
 * 7. The shared closing call to action; the footer follows from the layout.
 *
 * Elements marked `data-reveal` anywhere on the page reveal with the scroll
 * (useScrollReveal); nothing is pinned.
 */
export function AboutPage() {
  const pageRef = useRef<HTMLElement>(null);
  useScrollReveal(pageRef);

  return (
    <main ref={pageRef} className={styles.page}>
      <title>About — Reem Samy</title>
      <AboutIntro />
      <AboutPortrait />
      <AboutStory />
      <AboutJourney />
      <AboutSkills />
      <AboutValues />
      <ContactCta />
    </main>
  );
}
