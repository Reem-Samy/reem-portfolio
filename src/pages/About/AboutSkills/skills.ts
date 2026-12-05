/** Reem's eight skill areas (About "My Skills"), in order. */
export interface Skill {
  number: string;
  title: string;
  items: string[];
}

export const SKILLS: Skill[] = [
  {
    number: "01",
    title: "UI/UX Design",
    items: ["User Research", "Wireframing", "Prototyping", "Visual Design"],
  },
  {
    number: "02",
    title: "Frontend Development",
    items: ["HTML", "CSS", "JavaScript", "React.js"],
  },
  {
    number: "03",
    title: "Branding",
    items: [
      "Visual Identity",
      "Logo Design",
      "Brand Systems",
      "Creative Direction",
    ],
  },
  {
    number: "04",
    title: "3D Design",
    items: ["3D Modeling", "3D Animation", "3D Visuals", "Game Asset Design"],
  },
  {
    number: "05",
    title: "Digital Design",
    items: [
      "Social Media Design",
      "Marketing Materials",
      "Web Graphics",
      "Creative Assets",
    ],
  },
  {
    number: "06",
    title: "Prototyping",
    items: [
      "Interactive Prototypes",
      "User Flows",
      "High-Fidelity Design",
      "Design Systems",
    ],
  },
  {
    number: "07",
    title: "Tools",
    items: [
      "Figma",
      "Adobe Photoshop",
      "Adobe Illustrator",
      "VS Code",
      "Git & GitHub",
    ],
  },
  {
    number: "08",
    title: "And More",
    items: [
      "Problem Solving",
      "Communication",
      "Time Management",
      "Continuous Learning",
    ],
  },
];
