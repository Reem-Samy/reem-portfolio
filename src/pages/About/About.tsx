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
