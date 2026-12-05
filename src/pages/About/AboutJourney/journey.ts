/** Reem's education and experience, in order (About "Education & Experience"). */
export interface JourneyStep {
  key: string;
  /** Shown in full on the item, e.g. "2022 - Present". */
  period: string;
  /** The large marker in the sticky column while this item is current. */
  marker: string;
  title: string;
  text: string;
}

export const JOURNEY: JourneyStep[] = [
  {
    key: "student",
    period: "2022 - Present",
    marker: "2022",
    title: "Digital Arts & Design Student",
    text: "Exploring design, technology and creative media. Building a strong foundation in visual design, interaction design and digital arts.",
  },
  {
    key: "projects",
    period: "2023 - Present",
    marker: "2023",
    title: "Personal Projects",
    text: "Creating real-world projects to apply my skills in UI/UX design, frontend development, 3D design and branding.",
  },
  {
    key: "learning",
    period: "Ongoing",
    marker: "Now",
    title: "Continuous Learning",
    text: "Always exploring new tools, styles and technologies to improve my skills and create better experiences.",
  },
];
